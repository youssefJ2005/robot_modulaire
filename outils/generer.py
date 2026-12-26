#!/usr/bin/env python3
"""Génère les pages de séance du site.

  python3 outils/generer.py               régénère tout le site
  python3 outils/generer.py --nouvelle 8  prépare la fiche de la séance 8

Les médias sont copiés depuis projet_ROB3/, qui n'est jamais modifié.
"""
import argparse
import html
import json
import re
import shutil
import subprocess
import sys
from pathlib import Path

from PIL import Image, ImageFilter, ImageOps

SITE = Path(__file__).resolve().parent.parent
RACINE = SITE / 'robot_modulaire'
FICHES = SITE / 'outils' / 'seances'
PHOTOS = RACINE / 'assets' / 'photos'
PROJET = SITE.parent / 'projet_ROB3'
URL = 'https://rob.youssefjemai.fr'
VIDE = 'À REMPLIR'
# Images utilisées par la page d'accueil, en plus de celles des séances.
ACCUEIL = ['seance5_camera_sur_module.png', 'seance7_video_module_roulant.png', 'seance7_video_module_flottant.png']
ANIMATIONS = {'roues.mp4': 'module-roues.mp4', 'nautique.mp4': 'module-nautique.mp4'}

e = html.escape


def ffmpeg(*args):
    subprocess.run(['ffmpeg', '-v', 'error', '-y', *map(str, args)], check=True)


def preparer(media):
    """Copie un média dans le site et renvoie (nom, largeur, hauteur)."""
    source = PROJET / 'media' / media['fichier']
    video = source.suffix.lower() == '.mp4'
    sortie = PHOTOS / (source.stem + ('.mp4' if video else '.jpg'))
    image = sortie.with_suffix('.jpg')
    if source.exists():
        if video:
            # Le son est retiré : on peut y entendre d'autres personnes.
            ffmpeg('-i', source, '-an', '-map_metadata', '-1', '-c:v', 'libx264', '-crf', '27', '-pix_fmt', 'yuv420p',
                   '-vf', 'scale=min(720\\,iw):-2', '-movflags', '+faststart', sortie)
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


def figure(media):
    nom, l, h = preparer(media)
    legende = e(media['legende'])
    if nom.endswith('.mp4'):
        corps = (f'<video controls muted playsinline preload="none" width="{l}" height="{h}" aria-label="{legende}" '
                 f'poster="../assets/photos/{Path(nom).stem}.jpg" src="../assets/photos/{nom}"></video>')
    else:
        corps = f'<img width="{l}" height="{h}" loading="lazy" src="../assets/photos/{nom}" alt="{legende}">'
    return f'<figure>{corps}<figcaption>{legende}</figcaption></figure>'


def page(s, toutes):
    n = s['numero']
    numeros = [x['numero'] for x in toutes]
    i = numeros.index(n)
    avant = f'<a href="../seance{numeros[i - 1]}/">← Séance {numeros[i - 1]}</a>' if i else '<a href="../">← Retour au projet</a>'
    apres = f'<a href="../seance{numeros[i + 1]}/">Séance {numeros[i + 1]} →</a>' if i + 1 < len(numeros) else '<a href="../#avancement">Où en est le robot →</a>'
    etapes = '\n'.join(
        f'<details class="step-card" open><summary><span class="step-number">{k:02}</span><span>{e(x["titre"])}</span>'
        f'<span class="step-toggle" aria-hidden="true">+</span></summary><p>{e(x["texte"])}</p></details>'
        for k, x in enumerate(s['etapes'], 1))
    fil = ''.join(f'<a href="../seance{k}/"{" aria-current=page" if k == n else ""} aria-label="Séance {k}">{k}</a>' for k in numeros)
    premiere = next((m for m in s['medias'] if not m['fichier'].endswith('.mp4')), None)
    apercu = Path(premiere['fichier']).stem + '.jpg' if premiere else 'seance7_prototype_assemble.jpg'
    valeurs = {
        'N': n, 'NN': f'{n:02}', 'DATE': e(s['date']), 'TITRE': e(s['titre']), 'INTRO': e(s['intro']),
        'ETAPES': etapes, 'FIL': fil, 'FAIT': ''.join(f'<li>{e(x)}</li>' for x in s['fait']),
        'RESULTAT': e(s['resultat']), 'SUITE': e(s['suite']), 'MEDIAS': '\n'.join(map(figure, s['medias'])),
        'AVANT': avant, 'APRES': apres, 'APERCU': f'{URL}/robot_modulaire/assets/photos/{apercu}',
        'URL': f'{URL}/robot_modulaire/seance{n}/'}
    modele = (SITE / 'outils' / 'modele_seance.html').read_text()
    return re.sub(r'\{\{(\w+)\}\}', lambda m: str(valeurs[m[1]]), modele)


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
    suivante = (f'<div class="card card-next"><span class="num">SÉANCE {toutes[-1]["numero"] + 1:02} · À VENIR</span>'
                f'<h3>La prochaine étape</h3><p>{e(toutes[-1]["suite"])}</p></div>')
    t = remplacer(t, 'CARTES', '\n' + suivante + '\n' + cartes + '\n')
    t = remplacer(t, 'NOMBRE', f'{len(toutes)} séances')
    t = remplacer(t, 'DERNIERE', f'<a class="button" href="seance{toutes[-1]["numero"]}/">Lire la dernière séance →</a>')
    t = remplacer(t, 'MAJ', f'Mis à jour après la séance {toutes[-1]["numero"]}, le {e(toutes[-1]["date"])}.')
    fichier.write_text(t)


def charger():
    fiches = sorted((json.loads(f.read_text()) for f in FICHES.glob('seance*.json')), key=lambda s: s['numero'])
    pretes = []
    for s in fiches:
        if VIDE in json.dumps(s, ensure_ascii=False):
            print(f"Séance {s['numero']} : fiche incomplète, page non publiée.")
        else:
            pretes.append(s)
    return pretes


def nouvelle(n):
    fiche = FICHES / f'seance{n}.json'
    if fiche.exists():
        sys.exit(f'{fiche.name} existe déjà.')
    rapport = PROJET / 'rapport_hébdomadaire' / f'séance_{n}.md'
    texte = rapport.read_text() if rapport.exists() else ''
    date = re.search(r'\*\*Date :\*\*\s*(.+)', texte)
    medias = list(dict.fromkeys(re.findall(r'media/([\w.-]+\.(?:png|jpe?g|mp4))', texte)))
    fiche.write_text(json.dumps({
        'numero': n, 'date': date[1].strip() if date else VIDE, 'titre': VIDE,
        'carte': {'titre': VIDE, 'texte': VIDE}, 'intro': VIDE,
        'etapes': [{'titre': VIDE, 'texte': VIDE} for _ in range(3)],
        'fait': [VIDE], 'resultat': VIDE, 'suite': VIDE,
        'medias': [{'fichier': m, 'legende': VIDE} for m in medias]}, ensure_ascii=False, indent=2) + '\n')
    print(f'Fiche créée : {fiche.relative_to(SITE)}' + ('' if texte else f' (rapport {rapport.name} introuvable)'))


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
            shutil.copyfile(origine, RACINE / 'assets' / nom)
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
