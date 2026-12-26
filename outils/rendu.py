"""Convertit un rapport Markdown en HTML, en gardant sa structure."""
import html
import re
import unicodedata

IMAGE = r'!\[([^\]]*)\]\(([^)]+)\)'
BALISE = r'<img\s[^>]*>'
SPECIAL = re.compile(r'\s*(#{1,6}\s|```|\||[-*]\s|\d+\.\s|---+\s*$|<img|!\[|\[!\[)')
PUCE = re.compile(r'(\s*)([-*]|\d+\.)\s+(.*)')


def ancre(texte):
    t = unicodedata.normalize('NFKD', re.sub(r'<[^>]+>', '', html.unescape(texte))).encode('ascii', 'ignore').decode()
    return re.sub(r'[^a-z0-9]+', '-', t.lower()).strip('-')


def ligne(t):
    codes = []

    def garder(m):
        codes.append(f'<code>{html.escape(m[1], quote=False)}</code>')
        return f'\0{len(codes) - 1}\0'

    t = html.escape(re.sub(r'`([^`]+)`', garder, t), quote=False)

    def lien(m):
        # Les liens relatifs mènent au dépôt privé : seul leur texte est gardé.
        if not m[2].startswith('http'):
            return m[1]
        return f'<a href="{m[2]}" rel="noopener nofollow">{m[1]} ↗</a>'

    t = re.sub(r'\[([^\]]+)\]\(([^)]+)\)', lien, t)
    t = re.sub(r'\*\*(.+?)\*\*', r'<strong>\1</strong>', t)
    t = re.sub(r'(?<![\w*])\*(?!\s)(.+?)(?<!\s)\*(?![\w*])', r'<em>\1</em>', t)
    return re.sub(r'\0(\d+)\0', lambda m: codes[int(m[1])], t)


def images(t):
    """Renvoie [(source, texte, largeur)] si la ligne ne contient que des images."""
    trouvees = []

    def noter(m):
        s = m[0]
        if s.startswith('<'):
            a = dict(re.findall(r'(\w+)="([^"]*)"', s))
            trouvees.append((a['src'], a.get('alt', ''), int(a['width']) if 'width' in a else None))
        else:
            trouvees.append((m[2], m[1], None))
        return ''

    reste = re.sub(IMAGE + '|' + BALISE, noter, t)
    return trouvees if trouvees and not reste.strip() else None


def cellules(l):
    return [c.strip() for c in l.strip().strip('|').split('|')]


def tableau(lignes, media):
    entete, corps = cellules(lignes[0]), [cellules(l) for l in lignes[2:]]
    if any(images(c) for c in corps[0]):
        # Tableau servant à placer des images côte à côte.
        figures = [media([images(l[i])[0]], entete[i]) for l in corps for i in range(len(l)) if images(l[i])]
        return f'<div class="md-row">{"".join(figures)}</div>'
    tete = ''.join(f'<th scope="col">{ligne(c)}</th>' for c in entete)
    rangs = ''.join('<tr>' + ''.join(f'<td>{ligne(c)}</td>' for c in l) + '</tr>' for l in corps)
    return f'<div class="md-table" tabindex="0" role="region" aria-label="Tableau"><table><thead><tr>{tete}</tr></thead><tbody>{rangs}</tbody></table></div>'


def liste(lignes):
    sortie, pile = [], []
    for l in lignes:
        m = PUCE.match(l)
        if not m:
            sortie.append(' ' + ligne(l.strip()))
            continue
        retrait, genre = len(m[1]), 'ol' if m[2][0].isdigit() else 'ul'
        while pile and pile[-1][0] > retrait:
            sortie.append(f'</li></{pile.pop()[1]}>')
        if pile and pile[-1][0] == retrait:
            sortie.append('</li>')
        else:
            pile.append((retrait, genre))
            sortie.append(f'<{genre}>')
        sortie.append(f'<li>{ligne(m[3])}')
    while pile:
        sortie.append(f'</li></{pile.pop()[1]}>')
    return ''.join(sortie)


def rendre(texte, media):
    """media(images, legende) fabrique le HTML d'un groupe d'images.

    Renvoie (html, [(ancre, titre)]) ; le titre de niveau 1 est ignoré.
    """
    lignes = texte.splitlines()
    sortie, sommaire, i = [], [], 0
    while i < len(lignes):
        l = lignes[i]
        if not l.strip():
            i += 1
        elif l.lstrip().startswith('```'):
            j = i + 1
            while not lignes[j].lstrip().startswith('```'):
                j += 1
            sortie.append(f'<pre tabindex="0"><code>{html.escape(chr(10).join(lignes[i + 1:j]), quote=False)}</code></pre>')
            i = j + 1
        elif re.match(r'#{1,6}\s', l):
            niveau, titre = len(l) - len(l.lstrip('#')), ligne(l.lstrip('#').strip())
            if niveau == 2:
                sommaire.append((ancre(titre), titre))
            if niveau > 1:
                sortie.append(f'<h{niveau} id="{ancre(titre)}">{titre}</h{niveau}>')
            i += 1
        elif re.fullmatch(r'\s*-{3,}\s*', l):
            sortie.append('<hr>')
            i += 1
        elif l.lstrip().startswith('|'):
            j = i
            while j < len(lignes) and lignes[j].lstrip().startswith('|'):
                j += 1
            sortie.append(tableau(lignes[i:j], media))
            i = j
        elif PUCE.match(l):
            j = i
            while j < len(lignes) and lignes[j].strip() and (PUCE.match(lignes[j]) or lignes[j].startswith(' ')):
                j += 1
            sortie.append(liste(lignes[i:j]))
            i = j
        else:
            video = re.fullmatch(r'\[(.+)\]\(([^)]+\.mp4)\)\s*', l.strip())
            groupe = None if video else images(l)
            i += 1
            if video or groupe:
                # Une ligne en italique juste après l'image est sa légende.
                j = i
                while j < len(lignes) and not lignes[j].strip():
                    j += 1
                m = re.fullmatch(r'\*([^*].*[^*])\*', lignes[j].strip()) if j < len(lignes) else None
                if m:
                    i = j + 1
                texte_video = re.sub(IMAGE, r'\1', video[1]) if video else ''
                sortie.append(media(groupe or [(video[2], texte_video, 360)], m[1] if m else texte_video))
                continue
            paragraphe = [l]
            while i < len(lignes) and lignes[i].strip() and not SPECIAL.match(lignes[i]):
                paragraphe.append(lignes[i])
                i += 1
            sortie.append(f'<p>{"<br>".join(ligne(x.strip()) for x in paragraphe)}</p>')
    return '\n'.join(sortie), sommaire
