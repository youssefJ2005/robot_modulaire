# Repères du site ROB3

## Organisation et adresses
- Le dépôt `robot_modulaire` sert `rob.youssefjemai.fr` avec GitHub Pages (workflow `.github/workflows/pages.yml`).
- La page du robot est `robot_modulaire/index.html`, accessible à `/robot_modulaire/`.
- Les rapports sont dans `robot_modulaire/seance2/` à `seance7/`, soit `/robot_modulaire/seance2/`, etc.
- Le site personnel est séparé et doit être publié depuis le dépôt GitHub Pages `youssefJ2005.github.io` sur `youssefjemai.fr`.
- Séance 1 : signaler « absent » et ne pas inventer de rapport.

## Sources et contenu
- Utiliser uniquement les fichiers de `projet_ROB3/` pour le contenu du robot.
- Les photos publiées sont copiées depuis `projet_ROB3/media/` vers `robot_modulaire/assets/photos/`.
- Les modèles distribués sont copiés depuis `projet_ROB3/modèle 3D/` vers `robot_modulaire/assets/modeles/`.
- Les rapports Markdown sont recopiés dans `robot_modulaire/rapports/` et rendus sur chaque page avec les illustrations du projet.
- N’inclure aucune clé, mot de passe, adresse IP privée, donnée de connexion ni information personnelle sensible.
- Garder les affirmations d’avancement conformes aux rapports : distinguer explicitement conçu, testé, en cours et à faire.
- Le parcours personnel public reste limité aux faits fournis : Youssef Jemai étudie la robotique à Polytech Nice Sophia, Université Côte d’Azur. Ne pas inventer de biographie.

## Interface
- Palette uniquement noire, grise et blanche, avec contraste lisible.
- Navigation courte, liens descriptifs, focus clavier visible, cibles tactiles confortables et mise en page responsive.
- Les visionneuses OBJ doivent garder rotation, zoom, réinitialisation, adaptation au mobile et liens de téléchargement.
- Respecter `prefers-reduced-motion` et ne pas dépendre d’une image décorative pour expliquer une fonction.

## Publication
1. Copier le contenu du site dans le dépôt `robot_modulaire` sans y ajouter le dossier de projet privé.
2. Conserver le workflow GitHub Pages dans `.github/workflows/pages.yml`.
3. Dans Settings → Pages, définir le domaine `rob.youssefjemai.fr`.
4. Dans OVH, créer le CNAME `rob` → `youssefj2005.github.io` et conserver les enregistrements mail du domaine.
5. Le blogue racine nécessite un dépôt distinct `youssefJ2005.github.io`, avec son propre workflow Pages et le domaine `youssefjemai.fr` configuré dans Settings → Pages.
6. Dans OVH, les enregistrements A du domaine racine doivent pointer vers les adresses GitHub Pages documentées par GitHub; ne pas remplacer les MX/TXT de messagerie.
7. Vérifier après publication les routes `/robot_modulaire/` et `/robot_modulaire/seance2/` à `/seance7/`, la visionneuse, le chargement des rapports et les liens photo.

## Historique de cette refonte
- Ajout de la route `/robot_modulaire/` et d’une page distincte par séance.
- Copie des photos, OBJ, MTL et rapports depuis `projet_ROB3/` uniquement.
- Ajout d’une visionneuse 3D manipulable pour les deux modèles OBJ.
- Remplacement des pages de séance courtes par le rendu intégral des rapports source.
- Mise en place d’une présentation personnelle locale séparée (à publier depuis le dépôt racine dédié).
