# Carnet de muscu (appli perso)

Appli web installable sur iPhone (PWA). Marche hors ligne. Les données restent sur le téléphone.

## Fichiers

- `index.html`, `style.css`, `app.js` : l'appli.
- `sw.js` : le mode hors ligne. À chaque mise à jour, changer `VERSION` (ex. `carnet-v2`).
- `manifest.webmanifest`, `icons/` : l'installation sur l'écran d'accueil.

## Origine du code

Repris de l'artefact « Carnet de muscu » (programme v9) créé avec Claude pour cet usage personnel. Aucun code tiers ni open source réutilisé. Le style (noir, gris, blanc, rouge) est propre à cette appli.

## Tester sur le PC

Dans ce dossier `Perso`, lancer le serveur « carnet » (`.claude/launch.json`), puis ouvrir http://localhost:8765.

## Installer sur l'iPhone

1. L'appli doit être en ligne en https (ex. GitHub Pages). Mise en ligne seulement avec l'accord de Pierre-Louis.
2. Ouvrir le lien dans Safari.
3. Partager → « Sur l'écran d'accueil ».
4. Ouvrir une fois avec le réseau. Ensuite, elle marche sans réseau.

## Sauvegarde

Onglet Historique → « Exporter en CSV », une fois par semaine. L'appli le rappelle.
Pour reprendre les données de l'artefact : y faire « Exporter en CSV », puis ici « Importer un CSV ».
Attention : supprimer l'appli de l'écran d'accueil efface ses données.
