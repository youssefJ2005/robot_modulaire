# Repères du site ROB3

## Organisation
- Dépôt GitHub : `youssefJ2005/robot_modulaire`.
- Dossier local de publication : `site_robot_modulaire/`.
- Page robot : `robot_modulaire/index.html`, servie sous `rob.youssefjemai.fr/robot_modulaire/`.
- Une page par séance : `robot_modulaire/seanceN/`, générée depuis `outils/seances/seanceN.json`.
- Site personnel : dépôt `youssefJ2005.github.io`; dossier local `site_personnel/`.
- Séance 1 : indiquer que Youssef était absent; ne pas inventer de contenu.

## Contenu
- Utiliser les fichiers de `projet_ROB3/` comme source des faits sur le robot.
- Les photos publiques viennent de `projet_ROB3/media/`; les afficher en couleur.
- Les modèles OBJ et 3MF viennent de `projet_ROB3/modèle 3D/`.
- Écrire pour le grand public : phrases courtes, expliquer les mots techniques utiles, sur l’accueil seulement ; les pages de séance suivent le rapport.
- Ne pas exposer clés, mots de passe, adresses IP privées ou données de connexion.
- Distinguer clairement ce qui est conçu, essayé, réussi ou encore à faire.
- Ne pas inventer de détails biographiques. Les faits publics disponibles : étudiant en robotique à Polytech Nice Sophia, Université Côte d’Azur; projet ROB3 individuel.

## Interface
- Palette graphite chaud : niveaux de gris teintés chaud (fond #2c2a26 / #272523, texte ivoire, pas de blanc pur) et un seul accent sable #d9c7a6 pour l’action principale et la sélection; éviter un fond noir presque pur.
- Boutons et icônes : coins continus G2 (`corner-shape: squircle`, repli en arrondi classique).
- Robot 3D de l’accueil (`robot_modulaire/robot3d.js`) : le robot assemblé remplace la photo du haut (gardée en secours sans WebGL), puis se sépare ; chaque bloc `.piece-band` (corps, liaison, caméra) montre une pièce. Les textes de ces blocs reprennent ceux de la visionneuse et de l’accueil ; ne pas y inventer de faits.
- Fond 3D du site personnel : `python3 outils/nuage.py` écrit `outils/fond3d.bin`, à copier dans le site personnel si le modèle change.
- Garder les photos dans leurs couleurs d’origine.
- Dans la visionneuse 3D, la vue Face du module principal montre le côté où se pose l’écran; celle de la pièce de liaison montre les rails en T. Proposer aussi Dessus et Droite, puis laisser rotation et zoom libres.
- Pages de séance : sommaire repliable, boutons pour changer de séance, photos agrandies au clic. Photos toujours entières, jamais recadrées.
- Garder navigation visible, libellés simples, focus clavier et commandes adaptées au téléphone.
- Respecter `prefers-reduced-motion`.

## Domaines et publication
- GitHub Pages : `youssefJ2005/robot_modulaire` → `rob.youssefjemai.fr`.
- Blogue : `youssefJ2005/youssefJ2005.github.io` → `youssefjemai.fr`.
- La zone OVH utilise le CNAME `rob` vers `youssefj2005.github.io`; conserver MX et TXT de messagerie.
- Ne pas changer ces noms ni la destination DNS sans nécessité : GitHub Pages dépend du dépôt utilisateur `youssefJ2005.github.io` pour le domaine racine.

## Avancements et mises à jour
- **À chaque avancement montrable au public** (pièce reçue, essai réussi, impression, choix, commande…), même entre deux séances : l’ajouter en tête de `outils/avancement.json` (date + une phrase simple, les 4 plus récentes sont affichées), mettre à jour « État de chaque partie » sur l’accueil si besoin, puis générer et pousser le site.
- **Dès qu’une séance est poussée sur GitHub** (`projet_ROB3/`, rapport sans « (en cours) »), préparer sa page dans la foulée, sans attendre qu’on le demande.
- **Avant toute modification des sites : `git pull`**, ils peuvent être modifiés depuis un autre ordinateur.

## Après chaque séance terminée et poussée sur GitHub
- **La page d’une séance reproduit son rapport `séance_N.md`** : mêmes parties, tableaux, code et images, au même endroit et à la même taille. Ne pas la résumer.
1. `python3 outils/generer.py --nouvelle N` : crée la fiche `outils/seances/seanceN.json` et liste les images à contrôler.
2. Remplir la fiche : `titre` (sous le titre de la page), `carte` (accueil), `suite` (carte « À venir »). Une fiche avec « À REMPLIR » n’est pas publiée.
3. Regarder chaque image. Visages d’autres personnes : `"masquer": {"fichier.jpeg": [[x0, y0, x1, y1]]}` (pixels de l’original) ou `"exclure": {"fichier.mp4": "note affichée à la place"}`. Le son des vidéos est retiré automatiquement.
4. Mots à adapter pour le public (« Mac », adresses IP…) : liste `PUBLIC` de `outils/generer.py`. La génération s’arrête si un mot interdit reste.
5. Ajouter la séance à `outils/avancement.json` et mettre à jour à la main la section « Où en est le robot ? » de l’accueil.
6. `python3 outils/generer.py`, vérifier dans le navigateur (ordinateur et téléphone), puis commit et push.
- Ne jamais modifier à la main `robot_modulaire/seanceN/index.html` ni les parties entre repères `<!-- … -->` de l’accueil : elles sont régénérées.
- **`projet_ROB3/` n’est jamais modifié pour le site** : le générateur copie les médias, il n’écrit que dans `site_robot_modulaire/`.

## Historique
- 28/12 : nouvelles animations des modules (affiches `assets/module-*.jpg` extraites des vidéos par `generer.py`), choix du module, étapes de reconnaissance, bilan de l’avancement calculé d’après les étiquettes de l’accueil ; la carte de la prochaine séance indique « EN COURS » si son rapport existe.
- 28/12 : « Dernières avancées » sur l’accueil (`outils/avancement.json`).
- 26/12 : pages de séance refaites à partir des rapports `.md` (`outils/rendu.py`) ; galeries sans recadrage.
- 26/12 : accueil refait (photo du prototype, trois modules animés, fonctions, avancement, auteur) ; pages de séance générées depuis des fiches ; visages masqués, vidéo de classe retirée ; images allégées ; `claude.md`, `README.md` et `outils/` ne sont plus servis en ligne.
- 23/12 : modèles 3D redressés, visionneuse et navigation corrigées.
