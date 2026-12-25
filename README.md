# ♟ SamPro Chess Academy

**Apprendre les échecs hors ligne, de la première case à l’analyse d’une partie.**  
Adapté par [Salim El Mokhtar (Salimprof)](https://github.com/salimprof) · Version 1.0.0 · 25 décembre 2026

[**Télécharger le projet ZIP**](https://github.com/salimprof/SamPro-Chess-Academy/archive/refs/heads/main.zip) · [Guide français](GUIDE-FR.md) · [PDF français](GUIDE-FR.pdf) · [الدليل بالعربية](GUIDE-AR.md) · [PDF بالعربية](GUIDE-AR.pdf)

<div dir="rtl">

أكاديمية تفاعلية لتعلّم الشطرنج بالعربية والفرنسية والإنجليزية. بعد تنزيل الملف وفك الضغط، افتح <code>app/index.html</code> في المتصفح. يمكنك متابعة الدروس وحل الألغاز واللعب دون اتصال بالإنترنت.

</div>

**English** · An offline chess course in Arabic, French and English. Extract the ZIP, open `app/index.html` in your browser and choose your language.

## Démarrer en trois étapes

1. Téléchargez le ZIP et extrayez **tout le dossier** sur votre ordinateur.
2. Ouvrez [app/index.html](app/index.html) depuis le dossier extrait dans Chrome ou Edge. Sous Windows, vous pouvez aussi double-cliquer sur `Lancer-SamPro-Chess-Academy.bat`.
3. Choisissez la langue en haut de l’écran, puis ouvrez le premier royaume pour découvrir les cases et placer les pièces.

Le lien HTML sur GitHub affiche le code. Pour jouer, ouvrez le fichier local. L’application prête à l’emploi fonctionne sans installation, sans clé API et sans connexion après téléchargement.

## Explorer l’académie

| Objectif | Activité |
| --- | --- |
| Apprendre | 12 royaumes, 36 leçons, 80 exercices sur échiquier et 72 questions |
| S’entraîner | 56 puzzles, 6 mini-jeux et un défi quotidien de 5 activités |
| Jouer | Partie à deux sur le même écran ou contre Stockfish à 6 niveaux |
| Analyser | Relecture des coups, évaluation et repérage des erreurs |
| Créer | Laboratoire de positions, import FEN et puzzles personnels |
| Enseigner | Profils locaux, suivi des compétences, mode présentation, impression et export CSV |

Le parcours commence par l’échiquier, les tours, les cavaliers et la défense. Les élèves découvrent ensuite les règles spéciales, la valeur des pièces, les ouvertures, les techniques tactiques et les finales.

Chaque leçon suit sept étapes. Après le rappel et l’objectif, l’entraîneur explique son raisonnement. L’élève s’exerce avec aide, puis seul. Une évaluation et un soutien ciblé terminent la leçon.

### Exemple de séance de club de 30 minutes

* **5 min** · Projeter la position de départ et faire repérer deux cases.
* **10 min** · Suivre le modelage puis réaliser les exercices guidés en binômes.
* **10 min** · Chaque élève résout un exercice seul et explique son choix.
* **5 min** · Reprendre une difficulté commune et sauvegarder les résultats.

## Sauvegardes et confidentialité

La progression est conservée dans le stockage local du navigateur. Sur un ordinateur partagé, utilisez des pseudonymes. Avant de déplacer le dossier, de changer de navigateur ou d’effacer les données, ouvrez **Réglages → Mes données → Tout exporter (JSON)**. Utilisez **Importer une sauvegarde** pour restaurer les données.

Le CSV sert au suivi pédagogique, le PGN conserve une partie et le FEN décrit une position. Gardez les exports des élèves hors du dépôt.

## Structure et développement

| Dossier | Contenu |
| --- | --- |
| [app](app/) | Version autonome avec styles, polices et moteur Stockfish 10 |
| [source/src/app](source/src/app/) | Interface React 18 et TypeScript |
| [source/src/content](source/src/content/) | Leçons, questions et puzzles |
| [source/src/chess](source/src/chess/) | Règles des échecs et notation des coups |
| [source/src/i18n](source/src/i18n/) | Textes de l’interface |
| [source/tools](source/tools/) | Construction et scripts de contrôle |
| [LICENCES](LICENCES/README.md) | Crédits et conditions des composants tiers |

Pour reconstruire l’application avec Node.js et npm, exécutez depuis la racine du dépôt les commandes suivantes. Le premier téléchargement des dépendances nécessite Internet.

```sh
cd source
npm install
node tools/build.mjs
```

Ouvrez ensuite `source/dist/index.html`. La reconstruction laisse intact le dossier `app`. Les trois polices de `source/assets/fonts` ont été extraites du CSS fourni. Leur régénération reproduit le fichier original à l’octet près.

### Vérifications à l’import

Les tests de génération des coups (perft) ont réussi sur les six positions de référence aux profondeurs prévues par le script. Le contrôle des leçons a vérifié les positions, les réponses sur l’échiquier et les indices des bonnes réponses. Certains outils de développement utilisent des chemins temporaires locaux et demandent une adaptation avant exécution sur un autre ordinateur.

### Crédits

Le moteur [Stockfish.js](https://github.com/niklasf/stockfish.js) est fourni sous [GNU GPL v3](LICENCES/STOCKFISH-GPLv3.txt). Les polices Amiri et Cinzel sont sous SIL Open Font License 1.1. Consultez les [notes de provenance](LICENCES/README.md) et les [métadonnées du projet](source/package.json) pour les autres composants.
