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
- Écrire pour le grand public : phrases courtes, expliquer les mots techniques utiles, retirer les calculs détaillés et les tableaux qui ne servent pas à comprendre l’avancement.
- Pour chaque séance, résumer l’objectif, le travail, le résultat observé et la prochaine étape.
- Ne pas exposer clés, mots de passe, adresses IP privées ou données de connexion.
- Distinguer clairement ce qui est conçu, essayé, réussi ou encore à faire.
- Ne pas inventer de détails biographiques. Les faits publics disponibles : étudiant en robotique à Polytech Nice Sophia, Université Côte d’Azur; projet ROB3 individuel.

## Interface
- Palette gris charbon et niveaux de gris plus clairs; éviter un fond noir presque pur.
- Garder les photos dans leurs couleurs d’origine.
- Dans la visionneuse 3D, la vue Face du module principal montre le côté où se pose l’écran; celle de la pièce de liaison montre les rails en T. Proposer aussi Dessus et Droite, puis laisser rotation et zoom libres.
- Les pages de séance ont un fil d’étapes repliables et des boutons pour passer d’une séance à l’autre; garder les photos accessibles en grand format au clic.
- Garder navigation visible, libellés simples, focus clavier et commandes adaptées au téléphone.
- Respecter `prefers-reduced-motion`.

## Domaines et publication
- GitHub Pages : `youssefJ2005/robot_modulaire` → `rob.youssefjemai.fr`.
- Blogue : `youssefJ2005/youssefJ2005.github.io` → `youssefjemai.fr`.
- La zone OVH utilise le CNAME `rob` vers `youssefj2005.github.io`; conserver MX et TXT de messagerie.
- Ne pas changer ces noms ni la destination DNS sans nécessité : GitHub Pages dépend du dépôt utilisateur `youssefJ2005.github.io` pour le domaine racine.

## Après chaque séance terminée et poussée sur GitHub
1. `python3 outils/generer.py --nouvelle N` : crée `outils/seances/seanceN.json` à partir du rapport `séance_N.md` (date et liste des médias).
2. Remplir la fiche en langage grand public ; garder 4 à 6 médias. Une fiche qui contient encore « À REMPLIR » n’est pas publiée.
3. Vérifier chaque image. Visages d’autres personnes : les cacher avec `"masquer": [[x0, y0, x1, y1]]` (pixels de l’image d’origine). Le son des vidéos est retiré automatiquement.
4. Mettre à jour à la main, dans `robot_modulaire/index.html`, la section « Où en est le robot ? » et, si besoin, les photos.
5. `python3 outils/generer.py`, vérifier dans le navigateur (ordinateur et téléphone), puis commit et push.
- Ne jamais modifier à la main `robot_modulaire/seanceN/index.html` ni les parties entre repères `<!-- … -->` de l’accueil : elles sont régénérées.
- **`projet_ROB3/` n’est jamais modifié pour le site** : le générateur copie les médias, il n’écrit que dans `site_robot_modulaire/`.

## Historique
- 26/12 : accueil refait (photo du prototype, trois modules animés, fonctions, avancement, auteur) ; pages de séance générées depuis des fiches ; visages masqués, vidéo de classe retirée ; images allégées ; `claude.md`, `README.md` et `outils/` ne sont plus servis en ligne.
- 23/12 : modèles 3D redressés, visionneuse et navigation corrigées.
