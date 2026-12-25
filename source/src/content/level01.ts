import { Level, T, EMPTY_FEN } from './types';

export const level01: Level = {
  n: 1,
  emblem: 'castle',
  title: T('مملكة الرقعة', 'Le royaume de l’échiquier', 'The kingdom of the board'),
  subtitle: T('الرقعة، الإحداثيات، وترتيب القطع', 'L’échiquier, les coordonnées, la mise en place', 'The board, coordinates, and setup'),
  lessons: [
    {
      id: 'L1-1',
      level: 1,
      n: 1,
      title: T('الرقعة: 64 مربعاً', 'L’échiquier : 64 cases', 'The board: 64 squares'),
      objective: T(
        'أن تتعرّف على رقعة الشطرنج: ثمانية أعمدة وثمانية صفوف، ومربعات فاتحة وغامقة.',
        'Reconnaître l’échiquier : huit colonnes, huit rangées, cases claires et foncées.',
        'Recognise the chessboard: eight files, eight ranks, light and dark squares.',
      ),
      recall: [{
        q: T('قبل أن نبدأ: كم عدد قطع اللاعب الواحد في بداية المباراة؟', 'Avant de commencer : combien de pièces chaque joueur a-t-il au départ ?', 'To begin: how many pieces does each player have at the start?'),
        options: [T('8 قطع', '8 pièces', '8 pieces'), T('16 قطعة', '16 pièces', '16 pieces'), T('32 قطعة', '32 pièces', '32 pieces')],
        correct: 1,
        why: T('كل لاعب يبدأ بـ 16 قطعة: 8 بيادق و8 قطع كبيرة.', 'Chaque joueur commence avec 16 pièces : 8 pions et 8 pièces.', 'Each player starts with 16 pieces: 8 pawns and 8 pieces.'),
      }],
      model: [
        {
          text: T(
            'الرقعة مربعة، مقسومة إلى 8 أعمدة × 8 صفوف = 64 مربعاً. لاحظ المربعات الفاتحة والغامقة بالتبادل.',
            'L’échiquier est un carré divisé en 8 colonnes × 8 rangées = 64 cases, claires et foncées en alternance.',
            'The board is a square divided into 8 files × 8 ranks = 64 squares, alternating light and dark.',
          ),
          fen: EMPTY_FEN,
          highlights: ['a1', 'b1', 'c1', 'd1', 'e1', 'f1', 'g1', 'h1'],
        },
        {
          text: T(
            'الصف الأول الذي أمام اللاعب الأبيض يسمى الصف 1، والذي أمام الأسود الصف 8. المربع a1 غامق دائماً، ويوضع دائماً أمام اللاعب الأبيض في الزاوية اليمنى له.',
            'La rangée devant les Blancs est la rangée 1, celle devant les Noirs la rangée 8. La case a1 est toujours foncée, à la droite du joueur blanc.',
            'The rank in front of White is rank 1; in front of Black it is rank 8. a1 is always a dark square, on White’s right.',
          ),
          fen: EMPTY_FEN,
          highlights: ['a1', 'a8', 'h1', 'h8'],
        },
        {
          text: T(
            'الخطوط المائلة تسمى الأقطار. القطر الطويل من a1 إلى h8 كله غامق، والقطر من h1 إلى a8 كله فاتح. هذه الأقطار مهمة جداً للفيل والوزير.',
            'Les lignes obliques sont les diagonales. La grande diagonale a1–h8 est entièrement foncée, celle de h1–a8 entièrement claire. Elles sont essentielles pour le fou et la dame.',
            'Slanting lines are diagonals. a1–h8 is all dark, h1–a8 all light. Diagonals matter for bishops and queens.',
          ),
          fen: EMPTY_FEN,
          highlights: ['a1', 'b2', 'c3', 'd4', 'e5', 'f6', 'g7', 'h8'],
        },
      ],
      guided: [{
        fen: EMPTY_FEN,
        kind: 'square',
        prompt: T('انقر على المربع a1 (الزاوية اليمنى عند الأبيض، وهي غامقة).', 'Clique sur la case a1 (à la droite des Blancs, elle est foncée).', 'Click square a1 (White’s right-hand corner, a dark square).'),
        solutions: ['a1'],
        hint: T('العمود a هو الأول من اليسار عند الأسود، ومن اليمين عند الأبيض.', 'La colonne a est la première à gauche des Noirs, à droite des Blancs.', 'The a-file is leftmost for Black, rightmost for White.'),
      }],
      independent: [{
        fen: EMPTY_FEN,
        kind: 'square',
        prompt: T('انقر على المربع h8 (الزاوية البعيدة عند الأبيض).', 'Clique sur la case h8 (le coin opposé pour les Blancs).', 'Click square h8 (the far corner for White).'),
        solutions: ['h8'],
      }],
      mastery: [{
        q: T('كم مربعاً في الرقعة كلها؟', 'Combien de cases compte l’échiquier ?', 'How many squares are on the board?'),
        options: [T('64', '64', '64'), T('32', '32', '32'), T('100', '100', '100')],
        correct: 0,
        why: T('8 أعمدة × 8 صفوف = 64 مربعاً.', '8 colonnes × 8 rangées = 64 cases.', '8 files × 8 ranks = 64 squares.'),
      }],
      support: T(
        'إن التبس عليك الاتجاه: ضع الرقعة دائماً بحيث يكون المربع الفاتح في زاويتك اليمنى (قاعدة «الفاتح على اليمين»). ثم عُدّ الأعمدة من اليمين: a، b، c…',
        'En cas de doute : place toujours l’échiquier avec une case claire en bas à droite (« case claire à droite »). Puis compte les colonnes depuis la droite : a, b, c…',
        'If the direction confuses you: always set the board with a light square at your right (« light on the right »). Then count files from your right: a, b, c…',
      ),
    },
    {
      id: 'L1-2',
      level: 1,
      n: 2,
      title: T('أسماء المربعات', 'Le nom des cases', 'Naming the squares'),
      objective: T(
        'أن تسمّي أي مربع باسمه الصحيح: الحرف أولاً ثم الرقم، مثل e4.',
        'Nommer n’importe quelle case : la lettre puis le chiffre, par exemple e4.',
        'Name any square correctly: letter first, then number, e.g. e4.',
      ),
      recall: [{
        q: T('في الدرس السابق: ما لون المربع a1؟', 'Dans la leçon précédente : quelle est la couleur de a1 ?', 'From the last lesson: what colour is a1?'),
        options: [T('فاتح', 'Claire', 'Light'), T('غامق', 'Foncée', 'Dark')],
        correct: 1,
        why: T('a1 غامق دائماً، وهي زاوية الأبيض اليمنى.', 'a1 est toujours foncée : c’est le coin droit des Blancs.', 'a1 is always dark: it is White’s right-hand corner.'),
      }],
      model: [
        {
          text: T(
            'لكل مربع اسم من جزأين: حرف العمود (a إلى h) ثم رقم الصف (1 إلى 8). المربع الملوّن الآن هو e4.',
            'Chaque case a un nom en deux parties : la lettre de la colonne (a à h) puis le numéro de la rangée (1 à 8). La case colorée est e4.',
            'Each square has a two-part name: the file letter (a to h) then the rank number (1 to 8). The highlighted square is e4.',
          ),
          fen: EMPTY_FEN,
          highlights: ['e4'],
        },
        {
          text: T(
            'ابحث دائماً عن العمود أولاً ثم ارفع إصبعك إلى الصف. مثال: c6 = العمود c ثم الصف 6.',
            'Cherche d’abord la colonne, puis monte jusqu’à la rangée. Exemple : c6 = colonne c, rangée 6.',
            'Find the file first, then go up to the rank. Example: c6 = c-file, 6th rank.',
          ),
          fen: EMPTY_FEN,
          highlights: ['c6', 'f3'],
        },
        {
          text: T(
            'لاحظ أن اسم المربع يُكتب بالحرف الصغير ثم الرقم، بلا مسافة: d5 وليس 5d.',
            'Le nom s’écrit avec la lettre minuscule puis le chiffre, sans espace : d5 et non 5d.',
            'Names use a lowercase letter then the number, no space: d5, not 5d.',
          ),
          fen: EMPTY_FEN,
          highlights: ['d5'],
        },
      ],
      guided: [{
        fen: EMPTY_FEN,
        kind: 'square',
        prompt: T('انقر على المربع e4.', 'Clique sur la case e4.', 'Click square e4.'),
        solutions: ['e4'],
        hint: T('العمود e هو الخامس من اليسار عند الأبيض، والصف الرابع من الأسفل.', 'Colonne e : la cinquième depuis la gauche ; rangée 4 : la quatrième depuis le bas.', 'e-file: fifth from the left; rank 4: fourth from the bottom.'),
      }, {
        fen: EMPTY_FEN,
        kind: 'square',
        prompt: T('انقر على المربع c6.', 'Clique sur la case c6.', 'Click square c6.'),
        solutions: ['c6'],
        hint: T('العمود c ثم الصف السادس من الأسفل.', 'Colonne c, puis sixième rangée depuis le bas.', 'c-file, then the sixth rank from the bottom.'),
      }],
      independent: [{
        fen: EMPTY_FEN,
        kind: 'square',
        prompt: T('انقر على المربع g7.', 'Clique sur la case g7.', 'Click square g7.'),
        solutions: ['g7'],
      }],
      mastery: [{
        q: T('أي كتابة صحيحة لاسم المربع؟', 'Quelle écriture d’une case est correcte ?', 'Which square name is written correctly?'),
        options: [T('3f', '3f', '3f'), T('f3', 'f3', 'f3'), T('F3', 'F3', 'F3')],
        correct: 1,
        why: T('الحرف الصغير أولاً ثم الرقم: f3.', 'Lettre minuscule puis chiffre : f3.', 'Lowercase letter then number: f3.'),
      }],
      support: T(
        'تدرّب على خمسة مربعات فقط في كل مرة: a1، e4، h8، c6، f3. عندما تصبح سهلة، أضف غيرها.',
        'Entraîne-toi sur cinq cases à la fois : a1, e4, h8, c6, f3. Quand c’est facile, ajoute-en d’autres.',
        'Practise five squares at a time: a1, e4, h8, c6, f3. When they feel easy, add more.',
      ),
    },
    {
      id: 'L1-3',
      level: 1,
      n: 3,
      title: T('ترتيب القطع في البداية', 'La mise en place des pièces', 'Setting up the pieces'),
      objective: T(
        'أن ترتّب القطع الست عشرة لكل لاعب في مواضعها الصحيحة قبل المباراة.',
        'Placer correctement les seize pièces de chaque camp avant la partie.',
        'Place all sixteen pieces of each side correctly before a game.',
      ),
      recall: [{
        q: T('ما اسم المربع الذي في العمود d والصف 5؟', 'Quelle est la case colonne d, rangée 5 ?', 'Which square is d-file, rank 5?'),
        options: [T('d5', 'd5', 'd5'), T('5d', '5d', '5d'), T('b5', 'b5', 'b5')],
        correct: 0,
        why: T('الحرف ثم الرقم: d5.', 'La lettre puis le chiffre : d5.', 'Letter then number: d5.'),
      }],
      model: [
        {
          text: T(
            'البيادق الثمانية تصطف على الصف الثاني للأبيض والصف السابع للأسود. خلفها القطع الكبيرة.',
            'Les huit pions occupent la deuxième rangée des Blancs et la septième des Noirs. Les pièces se placent derrière.',
            'The eight pawns fill White’s second rank and Black’s seventh. The pieces stand behind them.',
          ),
          fen: 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w - - 0 1',
          highlights: ['a2', 'b2', 'c2', 'd2', 'e2', 'f2', 'g2', 'h2', 'a7', 'b7', 'c7', 'd7', 'e7', 'f7', 'g7', 'h7'],
        },
        {
          text: T(
            'من الزاوية نحو الوسط: القلعة، الحصان، الفيل، ثم الوزير على مربع لونه مثل لونها، ثم الملك. القاعدة الذهبية: «الوزير في مربعه» أي الوزير الأبيض على d1 الفاتح، والأسود على d8 الغامق.',
            'De l’angle vers le centre : tour, cavalier, fou, puis la dame sur une case de sa couleur, puis le roi. Règle d’or : « la dame sur sa couleur ».',
            'From the corner inward: rook, knight, bishop, then the queen on her own colour, then the king. Golden rule: « queen on her colour ».',
          ),
          fen: 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w - - 0 1',
          highlights: ['d1', 'd8', 'e1', 'e8'],
        },
        {
          text: T(
            'لاحظ التماثل: كل قطعة أمام نظيرتها. الملكان في العمود e، والوزيران في العمود d. راجع دائماً أن الملكين متقابلان قبل أول نقلة.',
            'Remarque la symétrie : chaque pièce fait face à son homologue. Les rois sur la colonne e, les dames sur la colonne d.',
            'Notice the symmetry: each piece faces its twin. Kings on the e-file, queens on the d-file.',
          ),
          fen: 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w - - 0 1',
          highlights: ['e1', 'e8', 'd1', 'd8', 'a1', 'h1', 'a8', 'h8'],
        },
      ],
      guided: [{
        fen: EMPTY_FEN,
        kind: 'square',
        prompt: T('أين يقف الوزير الأبيض في بداية المباراة؟ انقر مربعه.', 'Où se place la dame blanche au départ ? Clique sa case.', 'Where does the white queen start? Click her square.'),
        solutions: ['d1'],
        hint: T('الوزير على مربع لونه مثل لونه: الأبيض على مربع فاتح في العمود d.', 'La dame est sur une case de sa couleur : la blanche sur une case claire de la colonne d.', 'The queen stands on her own colour: white queen on a light square of the d-file.'),
      }, {
        fen: 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w - - 0 1',
        kind: 'square',
        prompt: T('انقر على الملك الأسود في الوضعية الابتدائية.', 'Clique sur le roi noir dans la position de départ.', 'Click the black king in the starting position.'),
        solutions: ['e8'],
        hint: T('الملكان متقابلان في العمود e.', 'Les rois se font face sur la colonne e.', 'The kings face each other on the e-file.'),
      }],
      independent: [{
        fen: EMPTY_FEN,
        kind: 'square',
        prompt: T('أين تقف القلعة البيضاء اليمنى (على جانب الملك)؟ انقر مربعها.', 'Où se trouve la tour blanche côté roi ? Clique sa case.', 'Where is the white rook on the king’s side? Click its square.'),
        solutions: ['h1'],
      }],
      mastery: [{
        q: T('أين يقف الوزير الأسود في بداية المباراة؟', 'Où se trouve la dame noire au départ ?', 'Where does the black queen start?'),
        options: [T('d8', 'd8', 'd8'), T('e8', 'e8', 'e8'), T('d1', 'd1', 'd1')],
        correct: 0,
        why: T('الوزير الأسود على d8، وهو مربع غامق مثل لونه.', 'La dame noire est en d8, case foncée comme sa couleur.', 'The black queen stands on d8, a dark square like her colour.'),
      }],
      support: T(
        'رتّب القطع بترتيب ثابت كل مرة: البيادق أولاً، ثم القلاع في الزوايا، ثم الأحصنة، ثم الفيلة، ثم الوزير والملك. الترتيب الثابت يمنع الخطأ.',
        'Range toujours dans le même ordre : pions, tours aux angles, cavaliers, fous, dame et roi. Un ordre fixe évite les erreurs.',
        'Always set up in the same order: pawns, rooks in the corners, knights, bishops, then queen and king. A fixed order prevents mistakes.',
      ),
    },
  ],
};
