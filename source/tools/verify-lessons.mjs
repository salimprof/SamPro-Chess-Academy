import { createRequire } from 'module';
const require = createRequire(import.meta.url);
const { LEVELS, Position } = require('/tmp/verify2.cjs');
let bad = 0, tasks = 0, quizzes = 0;
for (const lv of LEVELS) {
  for (const l of lv.lessons) {
    const check = (t, where) => {
      tasks++;
      let pos;
      try { pos = Position.fromFen(t.fen); } catch { console.log('BAD FEN', l.id, where); bad++; return; }
      if (t.kind === 'square') {
        for (const s of t.solutions) if (!/^[a-h][1-8]$/.test(s)) { console.log('BAD SQUARE', l.id, s); bad++; }
        return;
      }
      for (const s of t.solutions) {
        if (!pos.moveFromSan(s)) { console.log('BAD SAN', l.id, where, s, '|', t.fen); bad++; }
      }
    };
    l.guided.forEach((t, i) => check(t, 'guided' + i));
    l.independent.forEach((t, i) => check(t, 'indep' + i));
    (l.masteryTasks || []).forEach((t, i) => check(t, 'mastery' + i));
    [...l.recall, ...l.mastery].forEach(q => { quizzes++; if (q.correct < 0 || q.correct >= q.options.length) { console.log('BAD QUIZ', l.id); bad++; } });
    (l.model || []).forEach(m => { if (m.fen) { try { Position.fromFen(m.fen); } catch { console.log('BAD MODEL FEN', l.id); bad++; } } });
  }
}
console.log(`lessons: ${LEVELS.length}, tasks: ${tasks}, quizzes: ${quizzes}, problems: ${bad}`);
