# ROB3 — site du robot modulaire

Site public et carnet de bord du projet : <https://rob.youssefjemai.fr/robot_modulaire/>

- `robot_modulaire/` : le site (accueil, une page par séance, modèles 3D).
- `outils/seances/` : une fiche par séance ; `python3 outils/generer.py` transforme les rapports Markdown en pages, crée les cartes de l’accueil et copie les médias (Python, Pillow et ffmpeg nécessaires).
- Publication automatique sur GitHub Pages à chaque push (`.github/workflows/pages.yml`).

Les règles de rédaction et de publication sont dans [`claude.md`](claude.md).
