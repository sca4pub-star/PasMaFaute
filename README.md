# C'était pas prévu, chef !

Jeu d'ambiance médiéval-fantastique : un gobelin, une catastrophe, beaucoup de mauvaise foi.
HTML, CSS et JavaScript uniquement : ni PHP, ni serveur, ni API, ni abonnement.

## Lancer le jeu
Double-cliquez sur `index.html`. Pour tester le mode hors ligne, servez le dossier :
`python3 -m http.server` puis ouvrez http://localhost:8000.

## Publier sur GitHub Pages
1. Créez un dépôt GitHub.
2. Envoyez-y **le contenu** de ce dossier (`index.html` à la racine). Le site web de GitHub
   accepte 100 fichiers par envoi : faites-le en une ou deux fois, ou utilisez GitHub Desktop.
3. *Settings → Pages → Build and deployment* : source « Deploy from a branch », branche `main`, dossier `/ (root)`.
4. Après une à deux minutes, le jeu est à `https://VOTRE-NOM.github.io/NOM-DU-DEPOT/`.

GitHub Pages distingue les majuscules : gardez `IMAGES`, `COINS`, `SONS` tels quels.
Sur téléphone, « Ajouter à l'écran d'accueil » installe le jeu. Après un premier chargement, il fonctionne hors ligne.

## Règles
**Le principe.** Le Seigneur confie une mission, elle échoue, il veut un coupable. L'accusé choisit une carte,
invente une excuse, et peut accuser un autre gobelin. Excuse ratée : Regard Noir, un jeton de grâce en moins.

| Mode | Déroulement |
|---|---|
| Un appareil partagé (3 à 8) | Le jeu mène les manches. Seigneur tournant ou vote de la table. Fin au premier gobelin sans jeton. |
| Un téléphone par joueur | **Gobelin** : 3 têtes tirées de `trombines/` (les vies), 3 cartes (mise en page d'origine) et une compétence à usage unique. **Seigneur du Mal** : noms des joueurs, 3 vies chacun (une trombine différente par joueur ↔ crâne) et zone « Quête ». Les téléphones ne communiquent pas entre eux. |

Détails : la **patience** baisse à chaque accusation (à zéro, on ne peut plus accuser). Chaque gobelin a un
**pouvoir** utilisable une fois. Le **bagou** (excuses réussies) départage les ex aequo. Des **retournements** surgissent au hasard.

## Ajouter VOS cartes, jetons, cris et musique
L'archive d'origine ne contenait pas `IMAGES/`, `COINS/` ni `SONS/` : les fichiers présents sont **provisoires**.

| Vous avez | Faites |
|---|---|
| Vos cartes | Copiez-les dans `IMAGES/` (jpg, png, webp, gif, svg), supprimez les provisoires. Le nom du fichier est le titre affiché. |
| Vos têtes de gobelins | Copiez-les dans `trombines/` (images carrées de préférence). Au moins 10 pour qu'aucun joueur ne partage la sienne. |
| Vos jetons (appareil partagé) | Copiez-les dans `COINS/` (au moins 3). |
| Vos cris | Remplacez `SONS/Cri1.mp3`, `Cri2.mp3`, `Cri3.mp3`. |
| Une musique | `assets/music/ambiance.mp3` (sinon une ambiance est générée par le navigateur). |

**Puis, obligatoirement pour les images et la musique**, mettez la liste à jour : ouvrez `outils/ajouter-mes-cartes.html`
(aucune installation), ou lancez `python3 outils/maj_manifest.py`.

`Frame2.png`, `Background.png` et `Bck.jpg` ne sont pas utilisés : envoyez-les pour les intégrer.

## Quêtes et compétences (mode « un téléphone par joueur »)
- `quetes.txt` : une quête par ligne.
- `competences.txt` : une compétence par ligne, `Nom | Définition` (le délimiteur est la barre verticale).

Les lignes vides et celles qui commencent par `#` sont ignorées. En ligne (GitHub Pages ou serveur local),
les fichiers sont relus à chaque lancement. En ouvrant `index.html` depuis le disque, le navigateur n'a pas
le droit de les lire : la copie incluse dans `js/data.js` est utilisée. Un gobelin garde sa compétence
jusqu'à « Nouvelle partie ».

## Modifier le contenu (appareil partagé)
- `data/events.json` : missions, catastrophes, retournements, répliques.
- `data/cards.json` : accusations.
- `data/characters.json` : pouvoirs.

En ligne, ces fichiers priment. En ouvrant `index.html` depuis le disque, c'est la copie de `js/data.js` qui sert.

## Architecture
| Fichier | Rôle |
|---|---|
| `js/app.js` | Navigation, accueil, options, règles, effets |
| `js/rules.js` | Règles et calculs (sans affichage) |
| `js/game.js` / `table.js` | Les deux modes |
| `js/cards.js` / `characters.js` / `audio.js` | Cartes, personnages, sons |
| `js/data.js` / `assets-manifest.js` | Chemins, contenu, liste des images |
| `css/style.css` / `animations.css` | Apparence et animations |
| `sw.js`, `manifest.webmanifest` | Hors ligne et installation |

## Ressources
| Ressource | Emplacement | Origine |
|---|---|---|
| Illustration de lancement (intacte) | `assets/images/launch/accueil-original.png` | Fournie |
| Version allégée et recadrages pour le portrait | `assets/images/launch/*.webp` | Tirés de l'illustration |
| Portraits du gobelin et du Seigneur | `assets/images/characters/*.webp` | Tirés de l'illustration |
| Fond des écrans, icônes | `assets/images/backgrounds/`, `icons/` | Tirés de l'illustration |
| Son de carte | `carte.mp3` | Fourni |
| Anciennes pages PHP (référence, inutiles au jeu) | `original/` | Fournies |
| 36 cartes, 6 jetons | `IMAGES/`, `COINS/` | **Provisoires** |
| 3 cris | `SONS/` | **Provisoires** (synthèse) |
| Tête de gobelin et crâne des vies | `assets/images/characters/*.webp` | Tirés de l'illustration |
| 11 trombines | `trombines/` | 10 **provisoires**, 1 tirée de l'illustration |
| Quêtes et compétences | `quetes.txt`, `competences.txt` | Créées, à modifier librement |
| Police Crimson Text | `assets/fonts/` | SIL Open Font License |
