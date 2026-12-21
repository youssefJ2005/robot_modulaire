# ROB3 — site de présentation

Site vitrine statique en français pour présenter le projet de robot modulaire, ses séances, ses photographies et les modèles 3D déjà conçus. Il ne nécessite ni serveur applicatif, ni dépendance à installer.

## Prévisualiser

Ouvrir `index.html` dans un navigateur. Les polices utilisent Google Fonts ; le site reste lisible si elles ne chargent pas.

## Publier avec GitHub Pages

1. Créer un dépôt GitHub vide.
2. Copier le contenu de `site_rob3` à la racine du dépôt.
3. Dans **Settings → Pages**, choisir **GitHub Actions** comme source.
4. Envoyer les fichiers sur la branche `main`. Le workflow `.github/workflows/pages.yml` publiera le site.

Le site est autonome et n’embarque aucun code de commande du robot, donnée privée ou identifiant d’accès.

## Contenu

- `index.html` : accueil, modèles 3D à télécharger, séances 2 à 7, galerie photo et contact.
- `styles.css` : mise en page responsive.
- `script.js` : initialisation légère côté navigateur.
- `assets/` : photos/captures des séances et fichiers de modèles OBJ, MTL et 3MF.

Pour actualiser l’avancement, modifier les textes du carnet dans `index.html` après avoir vérifié le rapport de séance correspondant.
