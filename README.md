# C'était pas prévu, chef !

Jeu d'ambiance autour de la table, un téléphone par joueur. HTML, CSS et JavaScript, sans serveur ni PHP.

## Jouer
**JOUER** ouvre « Autour de la table » (avec le QR code à faire scanner).
- **Gobelin** : 3 vies (images de `COINS/` ou de `trombines/`, au choix dans les Options), 3 cartes, une compétence à usage unique. Toucher une carte la grise, toucher encore la remplace.
- **Seigneur du Mal** : quête et catastrophe, puis pour chaque joueur son nom, ses vies (tête ↔ crâne) et sa patience (0 à 5 bougies).

Les téléphones ne communiquent pas entre eux.

## Fichiers à personnaliser
| Élément | Emplacement |
|---|---|
| Cartes (le nom du fichier est le titre) | `IMAGES/` |
| Vies du gobelin | `COINS/` ou `trombines/` (réglage « Vies du gobelin ») |
| Têtes des joueurs (fiche du Seigneur) | `trombines/` |
| Cris | `SONS/` |
| Quêtes | `quetes.txt` : `Quête | Catastrophe` (catastrophe facultative) |
| Compétences | `competences.txt` : `Nom | Définition` |
| Musique (facultative) | `assets/music/ambiance.mp3` |

Les lignes vides ou commençant par `#` sont ignorées. En ouvrant `index.html` depuis le disque, les fichiers texte
ne sont pas relus (copie dans `js/data.js`) et la liste des images se met à jour avec `outils/ajouter-mes-cartes.html`.

## Publier sur GitHub Pages
*Settings → Pages* : source **GitHub Actions** (le fichier `.github/workflows/publier.yml` reconstruit la liste des
images et des sons). Sur une adresse `github.io` publique, le jeu lit aussi directement le contenu des dossiers.

## Code
`js/app.js` (navigation, options), `js/table.js` (gobelin et Seigneur), `js/audio.js`, `js/cards.js`,
`js/characters.js`, `js/rules.js` (tirages), `js/data.js` (chemins), `css/`, `sw.js` (hors ligne).

Police Crimson Text (SIL Open Font License). Illustration de lancement et `carte.mp3` fournis par l'auteur.
