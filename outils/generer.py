#!/usr/bin/env python3
"""Génère les pages de séance du site à partir des rapports Markdown.

  python3 outils/generer.py               régénère tout le site
  python3 outils/generer.py --nouvelle 8  prépare la fiche de la séance 8

Les médias sont copiés depuis projet_ROB3/, qui n'est jamais modifié.
"""
import argparse
import hashlib
import html
import json
import re
import shutil
import subprocess
import sys
from pathlib import Path

from PIL import Image, ImageFilter, ImageOps

from rendu import ligne, rendre

SITE = Path(__file__).resolve().parent.parent
RACINE = SITE / 'robot_modulaire'
FICHES = SITE / 'outils' / 'seances'
PHOTOS = RACINE / 'assets' / 'photos'
PROJET = SITE.parent / 'projet_ROB3'
URL = 'https://rob.youssefjemai.fr'
VIDE = 'À REMPLIR'
# Images utilisées par la page d'accueil, en plus de celles des séances.
ACCUEIL = ['seance7_prototype_assemble.jpg', 'seance7_assemblage_bois.jpg', 'seance5_impression_camera.jpg', 'seance7_ecran.jpg',
           'seance3_ultrasons_branchement.jpeg', 'seance3_impression_module_principal.jpeg', 'seance5_branchement_servos.jpg',
           'seance5_support_cartes.png', 'seance5_camera_sur_module.png']
ANIMATIONS = {'roues.mp4': 'module-roues.mp4', 'nautique.mp4': 'module-nautique.mp4'}

# Passages adaptés pour la version publique ; le rapport d'origine n'est pas modifié.
PUBLIC = [
    (r'le Mac\b', 'mon ordinateur portable'), (r'du Mac\b', 'de mon ordinateur portable'),
    (r'sur Mac\b', 'sur mon ordinateur portable'), (r'\bMac\b', 'ordinateur portable'),
    (r'\b\d{1,3}(?:\.\d{1,3}){3}\b', '<adresse IP>'), (r"les capteurs d'eau et de température", 'le capteur de température'),
]
INTERDITS = r'étanch|amphibie|\bMac\b|mot de passe|\b\d{1,3}(?:\.\d{1,3}){3}\b|À REMPLIR'

e = html.escape
utilises = set()


def ffmpeg(*args):
    subprocess.run(['ffmpeg', '-v', 'error', '-y', *map(str, args)], check=True)


def preparer(media):
    """Copie un média dans le site et renvoie (nom, largeur, hauteur)."""
    source = PROJET / 'media' / media['fichier']
    video = source.suffix.lower() in ('.mp4', '.gif')
    sortie = PHOTOS / (source.stem + ('.mp4' if video else '.jpg'))
    image = sortie.with_suffix('.jpg')
    if (sortie.name, image.name) in utilises:
        return (sortie.name, *Image.open(image).size)
    utilises.add((sortie.name, image.name))
    if source.exists():
        if video and sortie.exists() and sortie.stat().st_mtime > source.stat().st_mtime:
            pass  # vidéo déjà convertie
        elif video:
            # Le son est retiré : on peut y entendre d'autres personnes.
            ffmpeg('-i', source, '-an', '-map_metadata', '-1', '-c:v', 'libx264', '-crf', '31', '-pix_fmt', 'yuv420p',
                   '-vf', 'scale=min(540\\,iw):-2', '-movflags', '+faststart', sortie)
            ffmpeg('-i', sortie, '-frames:v', '1', image)
        else:
            im = ImageOps.exif_transpose(Image.open(source))
            if im.mode in ('RGBA', 'LA', 'P'):
                im = im.convert('RGBA')
                fond = Image.new('RGBA', im.size, 'white')
                im = Image.alpha_composite(fond, im)
            im = im.convert('RGB')
            for boite in media.get('masquer', []):
                zone = im.crop(boite)
                petite = zone.resize((6, 7), Image.BOX)
                im.paste(petite.resize(zone.size, Image.NEAREST).filter(ImageFilter.GaussianBlur(5)), boite[:2])
            im.thumbnail((2000, 2000))
            im.save(image, quality=84, optimize=True, progressive=True)
    elif not sortie.exists():
        sys.exit(f"Média introuvable : {media['fichier']}")
    return (sortie.name, *Image.open(image).size)


def fabrique(s):
    def media(groupe, legende):
        figures = []
        for source, texte, largeur in groupe:
            fichier = source.rsplit('/', 1)[-1]
            if fichier in s.get('exclure', {}):
                return f'<p class="md-note">{e(s["exclure"][fichier])}</p>'
            nom, l, h = preparer({'fichier': fichier, 'masquer': s.get('masquer', {}).get(fichier, [])})
            # Les images verticales ou petites gardent une taille raisonnable.
            taille = largeur or min(l, 760, round(620 * l / h))
            style = f'style="--w:{taille}px"'
            if nom.endswith('.mp4'):
                boucle = ' loop' if fichier.endswith('.gif') else ''
                corps = (f'<video controls muted playsinline{boucle} preload="none" width="{l}" height="{h}" aria-label="{e(texte)}" '
                         f'poster="../assets/photos/{Path(nom).stem}.jpg" src="../assets/photos/{nom}"></video>')
            else:
                corps = f'<img width="{l}" height="{h}" loading="lazy" src="../assets/photos/{nom}" alt="{e(texte)}">'
            figures.append(f'<div class="md-img" {style}>{corps}</div>')
        bas = f'<figcaption>{ligne(legende)}</figcaption>' if legende else ''
        return f'<figure class="md-figure"><div class="md-row">{"".join(figures)}</div>{bas}</figure>'
    return media


def lire_rapport(n):
    texte = (PROJET / 'rapport_hébdomadaire' / f'séance_{n}.md').read_text()
    for motif, public in PUBLIC:
        texte = re.sub(motif, public, texte)
    return texte


def page(s, toutes):
    n = s['numero']
    numeros = [x['numero'] for x in toutes]
    i = numeros.index(n)
    avant = f'<a href="../seance{numeros[i - 1]}/">← Séance {numeros[i - 1]}</a>' if i else '<a href="../">← Retour au projet</a>'
    apres = f'<a href="../seance{numeros[i + 1]}/">Séance {numeros[i + 1]} →</a>' if i + 1 < len(numeros) else '<a href="../#avancement">Où en est le robot →</a>'
    fil = ''.join(f'<a href="../seance{k}/"{" aria-current=page" if k == n else ""} aria-label="Séance {k}">{k}</a>' for k in numeros)
    corps, sommaire = rendre(s['rapport'], fabrique(s))
    apercu = re.search(r'photos/([\w.-]+\.jpg)', corps)
    valeurs = {
        'N': n, 'NN': f'{n:02}', 'DATE': e(s['date']), 'TITRE': e(s['titre']), 'INTRO': e(s['carte']['texte']),
        'FIL': fil, 'RAPPORT': corps, 'SOMMAIRE': ''.join(f'<li><a href="#{a}">{t}</a></li>' for a, t in sommaire),
        'AVANT': avant, 'APRES': apres,
        'APERCU': f'{URL}/robot_modulaire/assets/photos/{apercu[1] if apercu else "seance7_prototype_assemble.jpg"}',
        'URL': f'{URL}/robot_modulaire/seance{n}/'}
    modele = (SITE / 'outils' / 'modele_seance.html').read_text()
    resultat = re.sub(r'\{\{(\w+)\}\}', lambda m: str(valeurs[m[1]]), modele)
    interdit = re.search(INTERDITS, resultat)
    if interdit:
        sys.exit(f'Séance {n} : « {interdit[0]} » ne doit pas être publié (voir PUBLIC dans generer.py).')
    return versionner(resultat)


def versionner(texte):
    """Ajoute une empreinte aux styles et scripts pour éviter les anciennes versions en cache."""
    def marque(m):
        return f'{m[1]}?v={hashlib.md5((RACINE / m[2]).read_bytes()).hexdigest()[:8]}"'
    return re.sub(r'("(?:\.\./)?((?:site\.css|interactions\.js|viewer\.js|robot3d\.js|assets/module-\w+\.(?:mp4|jpg))))(?:\?v=\w+)?"', marque, texte)


def remplacer(texte, balise, contenu):
    motif = rf'(<!-- {balise} -->).*?(<!-- /{balise} -->)'
    texte, nb = re.subn(motif, lambda m: m[1] + contenu + m[2], texte, flags=re.S)
    if not nb:
        sys.exit(f'Repère {balise} absent de index.html')
    return texte


def accueil(toutes):
    fichier = RACINE / 'index.html'
    t = fichier.read_text()
    cartes = '\n'.join(
        f'<a class="card card-link" href="seance{s["numero"]}/"><span class="num">SÉANCE {s["numero"]:02} · {e(s["date"]).upper()}</span>'
        f'<h3>{e(s["carte"]["titre"])}</h3><p>{e(s["carte"]["texte"])}</p>'
        f'<span class="card-action">Découvrir cette séance <span aria-hidden="true">→</span></span></a>'
        for s in reversed(toutes))
    n = toutes[-1]['numero'] + 1
    etat = 'EN COURS' if (PROJET / 'rapport_hébdomadaire' / f'séance_{n}(en cours).md').exists() else 'À VENIR'
    suivante = (f'<div class="card card-next"><span class="num">SÉANCE {n:02} · {etat}</span>'
                f'<h3>La prochaine étape</h3><p>{e(toutes[-1]["suite"])}</p></div>')
    t = remplacer(t, 'CARTES', '\n' + suivante + '\n' + cartes + '\n')
    t = remplacer(t, 'NOMBRE', f'{len(toutes)} séances')
    t = remplacer(t, 'DERNIERE', f'<a class="button" href="seance{toutes[-1]["numero"]}/">Lire la dernière séance →</a>')
    nouvelles = json.loads((SITE / 'outils' / 'avancement.json').read_text())
    nb = [t.count(f'class="badge {k}"') for k in ('ok', 'wip', 'todo')]
    t = remplacer(t, 'BILAN', '<div class="bilan"><div class="bilan-barre" aria-hidden="true">' + ''.join(
        f'<i class="{k}" style="flex:{v}"></i>' for k, v in zip(('ok', 'wip', 'todo'), nb) if v)
        + f'</div><p>{nb[0]} parties réussies · {nb[1]} en cours · {nb[2]} à faire</p></div>')
    t = remplacer(t, 'MAJ', f'Mis à jour le {e(nouvelles[0]["date"])}.')
    t = remplacer(t, 'NOUVELLES', ''.join(
        f'<li><span>{e(x["date"])}</span><p>{e(x["texte"])}</p></li>' for x in nouvelles[:4]))
    fichier.write_text(versionner(t))


def charger():
    fiches = sorted((json.loads(f.read_text()) for f in FICHES.glob('seance*.json')), key=lambda s: s['numero'])
    pretes = []
    for s in fiches:
        if VIDE in json.dumps(s, ensure_ascii=False):
            print(f"Séance {s['numero']} : fiche incomplète, page non publiée.")
        else:
            s['rapport'] = lire_rapport(s['numero'])
            s['date'] = re.search(r'\*\*Date :\*\*\s*(.+)', s['rapport'])[1].strip()
            pretes.append(s)
    return pretes


def nouvelle(n):
    fiche = FICHES / f'seance{n}.json'
    if fiche.exists():
        sys.exit(f'{fiche.name} existe déjà.')
    rapport = PROJET / 'rapport_hébdomadaire' / f'séance_{n}.md'
    if not rapport.exists():
        sys.exit(f'{rapport.name} introuvable : la séance doit être terminée.')
    fiche.write_text(json.dumps({'numero': n, 'titre': VIDE, 'carte': {'titre': VIDE, 'texte': VIDE}, 'suite': VIDE,
                                 'masquer': {}, 'exclure': {}}, ensure_ascii=False, indent=2) + '\n')
    medias = dict.fromkeys(re.findall(r'media/([\w.-]+)', rapport.read_text()))
    print(f'Fiche créée : {fiche.relative_to(SITE)}\nImages à contrôler (visages, écrans) : ' + ', '.join(medias))


def generer():
    toutes = charger()
    PHOTOS.mkdir(parents=True, exist_ok=True)
    for s in toutes:
        dossier = RACINE / f"seance{s['numero']}"
        dossier.mkdir(exist_ok=True)
        (dossier / 'index.html').write_text(page(s, toutes))
        ancien = SITE / 'seances' / f"seance-{s['numero']}"
        ancien.mkdir(parents=True, exist_ok=True)
        cible = f"/robot_modulaire/seance{s['numero']}/"
        (ancien / 'index.html').write_text(
            f'<!doctype html><html lang="fr"><meta charset="utf-8"><meta http-equiv="refresh" content="0;url={cible}">'
            f'<title>Séance {s["numero"]} — ROB3</title><p><a href="{cible}">Ouvrir la séance {s["numero"]}</a></p></html>\n')
    for f in ACCUEIL:
        preparer({'fichier': f})
    for source, nom in ANIMATIONS.items():
        origine = PROJET / 'videos_attachements' / 'videos' / source
        if origine.exists():
            video = RACINE / 'assets' / nom
            if not video.exists() or video.stat().st_mtime < origine.stat().st_mtime:
                ffmpeg('-i', origine, '-an', '-map_metadata', '-1', '-c:v', 'libx264', '-preset', 'slow', '-crf', '25',
                       '-pix_fmt', 'yuv420p', '-movflags', '+faststart', video)
                ffmpeg('-sseof', '-0.2', '-i', video, '-frames:v', '1', '-q:v', '3', video.with_suffix('.jpg'))
    gardes = {nom for paire in utilises for nom in paire}
    for f in PHOTOS.iterdir():
        if f.name not in gardes:
            f.unlink()
    accueil(toutes)
    pages = ['/robot_modulaire/'] + [f"/robot_modulaire/seance{s['numero']}/" for s in toutes]
    (SITE / 'sitemap.xml').write_text(
        '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'
        + ''.join(f'<url><loc>{URL}{p}</loc></url>\n' for p in pages) + '</urlset>\n')
    print(f'{len(toutes)} séances générées.')


if __name__ == '__main__':
    a = argparse.ArgumentParser()
    a.add_argument('--nouvelle', type=int, metavar='N')
    n = a.parse_args().nouvelle
    nouvelle(n) if n else generer()
