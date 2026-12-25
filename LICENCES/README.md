# Licences et provenance

## Stockfish 10 (moteur d'échecs)
- Fichier : `app/sf-src.js` (source du moteur, embarqué dans l'application)
- Origine : paquet npm `stockfish.js` 10.0.2 (https://github.com/niklasf/stockfish.js),
  compilation Emscripten du Stockfish de T. Romstad, M. Costalba, J. Kiiski, G. Linscott
  et contributeurs, variantes par D. Dugovic.
- Licence : GNU GPL v3 — texte complet dans `STOCKFISH-GPLv3.txt`.
- L'application charge ce moteur localement, sans réseau.

## Polices
- **Amiri** (arabe) — SIL Open Font License 1.1, Khaled Hosny.
- **Cinzel** (latin, titres) — SIL Open Font License 1.1, Natanael Gama.
- Les polices sont intégrées au fichier `app/fonts.css` (base64).

## Illustrations
Pièces d'échecs, personnages (le hibou, le pion, le cavalier), emblèmes des royaumes :
dessins vectoriels originaux créés pour cette application (SVG dans le code source).

## Code
React 18 (MIT), esbuild (MIT). Le moteur de règles, l'interface et les contenus
ont été écrits pour ce projet.
