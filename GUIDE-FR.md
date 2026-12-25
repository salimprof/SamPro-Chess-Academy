# SamPro Chess Academy — guide d'utilisation
**Adapté par Salim El Mokhtar (Salimprof)**

## 1. Lancer l'application
1. Ouvrez le dossier `SamPro-Chess-Academy`.
2. Double-cliquez sur `Lancer-SamPro-Chess-Academy.bat`.
3. L'académie s'ouvre dans votre navigateur (Chrome ou Edge).

Aucune installation, aucun réseau, aucune clé API. Tout est dans le dossier.

**Note honnête :** il n'y a pas d'EXE. La livraison est ce dossier avec son lanceur `.bat`. Je n'ai pas construit d'EXE et je ne l'ai pas testé, donc je ne l'annonce pas.

## 2. Contenu
- **Royaumes** : carte de 12 royaumes, 36 leçons. Un royaume s'ouvre après deux leçons du précédent.
- **Apprendre** : sept étapes par leçon — rappel, objectif, modélisation (l'entraîneur réfléchit à voix haute), pratique guidée, application autonome, évaluation, soutien ciblé.
- **S'entraîner** : puzzles classés par difficulté, solutions vérifiées automatiquement (mat forcé ou gain matériel), et six mini-jeux : chasse au mat, jeu du cavalier, repérer la pièce menacée, protéger le roi, trouver le coup fautif, choisir la meilleure case. Les réponses des mini-jeux sont calculées par le moteur de règles à l'ouverture, jamais écrites à l'avance.
- **Jouer** : contre l'ordinateur (six niveaux) ou à deux sur le même écran, avec annulation, retournement, sauvegarde, export PGN et copie FEN.
- **Analyser** : relecture coup par coup, évaluation du moteur, classement des erreurs (imprécision, erreur, gaffe).
- **Laboratoire** : composer une position, la charger en FEN, l'enregistrer comme puzzle personnel.
- **Défi du jour** : cinq activités courtes tirées des leçons, avec série de jours.
- **Ma progression** : carte des compétences, maîtrise par leçon, points à soutenir.
- **Enseignant** : comptes locaux sous pseudonyme, diagnostic, export CSV, version imprimable, mode présentation.

## 3. Langues
Arabe (de droite à gauche), français, anglais — depuis la barre du haut. Le contenu est traduit intégralement.

## 4. Sauvegarde
- La progression est enregistrée automatiquement sur cet appareil (localStorage).
- Export : Réglages → Mes données → « Tout exporter (JSON) ».
- Import : même endroit → « Importer une sauvegarde ».

## 5. Moteur
Stockfish 10 embarqué (licence GPLv3), exécuté dans un fil séparé : l'interface ne gèle jamais. Licence complète dans `LICENCES`.

## 6. Confidentialité
Aucun réseau, aucun compte, aucune publicité, aucune donnée personnelle. Les pseudonymes restent locaux.

## 7. Vérifications faites
- Règles des échecs testées par perft sur six positions de référence jusqu'à la profondeur 4 : résultats exacts.
- 80 exercices sur échiquier et 72 questions de leçon contrôlés automatiquement (FEN valides, coups légaux en notation SAN).
- 56 puzzles à solution vérifiée (mats en un et gains matériels, contrôlés par le moteur de règles).
- Interface testée en 1366×768 (aucune erreur console sur les neuf écrans).
- Parcours complet testé : leçon terminée de bout en bout, score enregistré, progression conservée après rechargement ; partie contre Stockfish avec réponse du moteur ; puzzle résolu ; analyse d'une partie enregistrée ; mode présentation.

## 8. Sources
Dans `source` : le code complet (React + TypeScript) et les scripts de construction. Pour reconstruire :
```
npm install
node tools/build.mjs
```
