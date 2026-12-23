# Repères du site ROB3

## Organisation
- Dépôt GitHub : `youssefJ2005/robot_modulaire`.
- Dossier local de publication : `site_robot_modulaire/`.
- Page robot : `robot_modulaire/index.html`, servie sous `rob.youssefjemai.fr/robot_modulaire/`.
- Une page simple par séance : `robot_modulaire/seance2/` à `seance7/`.
- Site personnel : dépôt `youssefJ2005.github.io`; dossier local `site_personnel/`.
- Séance 1 : indiquer que Youssef était absent; ne pas inventer de contenu.

## Contenu
- Utiliser les fichiers de `projet_ROB3/` comme source des faits sur le robot.
- Les photos publiques viennent de `projet_ROB3/media/`; les afficher en couleur.
- Les modèles OBJ, MTL et 3MF viennent de `projet_ROB3/modèle 3D/`.
- Écrire pour le grand public : phrases courtes, expliquer les mots techniques utiles, retirer les calculs détaillés et les tableaux qui ne servent pas à comprendre l’avancement.
- Pour chaque séance, résumer l’objectif, le travail, le résultat observé et la prochaine étape.
- Ne pas exposer clés, mots de passe, adresses IP privées ou données de connexion.
- Distinguer clairement ce qui est conçu, essayé, réussi ou encore à faire.
- Ne pas inventer de détails biographiques. Les faits publics disponibles : étudiant en robotique à Polytech Nice Sophia, Université Côte d’Azur; projet ROB3 individuel.

## Interface
- Palette gris charbon et niveaux de gris plus clairs; éviter un fond noir presque pur.
- Garder les photos dans leurs couleurs d’origine.
- Dans la visionneuse 3D, la vue Face du module principal montre le côté où se pose l’écran; celle de la pièce de liaison montre les rails en T. Proposer aussi Dessus et Droite, puis laisser rotation et zoom libres.
- Les séances peuvent comporter un fil d’étapes repliables et une progression visible; garder les photos accessibles en grand format au clic.
- Garder navigation visible, libellés simples, focus clavier et commandes adaptées au téléphone.
- Respecter `prefers-reduced-motion`.

## Domaines et publication
- GitHub Pages : `youssefJ2005/robot_modulaire` → `rob.youssefjemai.fr`.
- Blogue : `youssefJ2005/youssefJ2005.github.io` → `youssefjemai.fr`.
- La zone OVH utilise le CNAME `rob` vers `youssefj2005.github.io`; conserver MX et TXT de messagerie.
- Ne pas changer ces noms ni la destination DNS sans nécessité : GitHub Pages dépend du dépôt utilisateur `youssefJ2005.github.io` pour le domaine racine.

## Modifications de cette version
- Résumés de séances simplifiés et illustrés, sans tableaux techniques d’origine.
- Fond gris charbon éclairci et photos conservées en couleur.
- Modèle principal orienté sur le côté écran au chargement; la liaison s’ouvre sur ses rails en T. Les trois angles Face, Dessus et Droite sont accessibles pour chaque modèle.
- Chaque page de séance comprend un parcours d’étapes repliables et une barre d’avancement; ses photos peuvent s’ouvrir en grand format.
- Site personnel repensé en pages Accueil, Parcours, Projets et Contact avec menu mobile.
- 23/12 : modèles 3D redressés (les OBJ ont l’axe Z vers le haut), centrés et cadrés; boutons sortis de l’image; la molette zoome seulement après un clic.
- 23/12 : titres visibles sous la barre fixe, textes agrandis, vouvoiement partout, flèches cohérentes (→ interne, ↗ autre site, ↓ téléchargement ou plus bas).
- 23/12 : chaque photo garde `width` et `height` dans le HTML pour que la page ne saute pas; la visionneuse affiche « Vue libre » après une rotation à la main.
