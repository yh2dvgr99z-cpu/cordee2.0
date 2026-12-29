# Cordée

Jeu de calcul mental en français, du CP au niveau expert : on gravit une montagne en 3D en répondant à des calculs.

- 6 camps, 48 niveaux, puis des ascensions de plus en plus difficiles
- une leçon courte avant chaque notion
- évaluation du niveau, sprint de 60 secondes, mode sans fin, défi du jour
- installable sur téléphone et ordinateur, jouable sans connexion

Aucun compte, aucune publicité, aucune donnée envoyée : la progression reste sur l'appareil.

## Lancer en local

```
python3 -m http.server 8000
```

Puis ouvrir http://localhost:8000. Il n'y a rien à compiler.

## Mettre en ligne avec GitHub Pages

Dans le dépôt : Settings, Pages, « Deploy from a branch », branche `main`, dossier `/ (root)`.

## Fichiers

| Fichier | Rôle |
|---|---|
| `jeu.js` | déroulement du jeu, écrans, sauvegarde |
| `niveaux.js` | exercices de chaque niveau et questions d'évaluation |
| `lecons.js` | leçons et schémas |
| `scene.js` | montagne en 3D |
| `sw.js` | fonctionnement hors connexion |
| `terrain.js`, `sol-*.jpg` | relief et lumière, générés par `outils/relief.py` |

Pour régénérer le relief : `pip install numba scipy pillow numpy`, puis `cd outils && python3 relief.py`, et changer `VERSION` dans `sw.js`.

## Tests

`node outils/tests.js` tire des milliers de questions et recalcule leurs réponses, puis vérifie les égalités des leçons.

## Licences des ressources incluses

three.js (MIT) et la police Archivo (SIL Open Font License) : voir `lib/`.
