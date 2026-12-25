/* Stockfish client: runs the bundled engine in a Web Worker (blob), so the
 * interface never freezes. Falls back gracefully if the worker cannot start. */

export interface EngineLine {
  multipv: number;
  depth: number;
  scoreCp?: number;
  scoreMate?: number;
  pv: string[];
}

export interface EngineResult {
  best: string;      // uci move
  ponder?: string;
  lines: EngineLine[];
  depth: number;
}

type InfoCb = (line: EngineLine) => void;

declare global {
  interface Window { __STOCKFISH_SRC__?: string }
}

export class ChessEngine {
  private worker: Worker | null = null;
  private readyResolve: ((ok: boolean) => void) | null = null;
  ready: Promise<boolean>;
  private listeners: InfoCb[] = [];
  private resultResolve: ((r: EngineResult) => void) | null = null;
  private current: EngineLine[] = [];
  private lastDepth = 0;
  private busy = false;
  failed = false;

  constructor() {
    this.ready = new Promise<boolean>(res => { this.readyResolve = res; });
    this.start();
  }

  private start() {
    try {
      const src = window.__STOCKFISH_SRC__;
      if (!src) { this.failed = true; this.readyResolve?.(false); return; }
      const blob = new Blob([src], { type: 'text/javascript' });
      const url = URL.createObjectURL(blob);
      const w = new Worker(url);
      this.worker = w;
      let gotUci = false;
      w.onerror = () => { this.failed = true; if (!gotUci) this.readyResolve?.(false); };
      w.onmessage = (e: MessageEvent) => this.onLine(String(e.data));
      w.postMessage('uci');
      // NOTE: this asm.js build hangs if 'setoption name Threads' is sent (single-thread build).
      w.postMessage('setoption name Hash value 16');
      w.postMessage('isready');
      setTimeout(() => { if (!gotUci) { this.failed = true; this.readyResolve?.(false); } }, 20000);
    } catch {
      this.failed = true;
      this.readyResolve?.(false);
    }
  }

  private onLine(text: string) {
    if (text === 'uciok') { this.readyResolve?.(true); return; }
    if (text.startsWith('info ') && text.includes(' pv ')) {
      const line = parseInfo(text);
      if (line) {
        this.lastDepth = line.depth;
        const i = this.current.findIndex(l => l.multipv === line.multipv);
        if (i >= 0) this.current[i] = line; else this.current.push(line);
        this.listeners.forEach(cb => cb(line));
      }
      return;
    }
    if (text.startsWith('bestmove')) {
      const parts = text.split(/\s+/);
      const result: EngineResult = {
        best: parts[1] || '',
        ponder: parts[3],
        lines: this.current.slice().sort((a, b) => a.multipv - b.multipv),
        depth: this.lastDepth,
      };
      this.busy = false;
      const r = this.resultResolve;
      this.resultResolve = null;
      if (r) r(result);
    }
  }

  onInfo(cb: InfoCb) { this.listeners.push(cb); return () => { this.listeners = this.listeners.filter(x => x !== cb); }; }

  setSkill(level: number) {
    // 0 (weakest) .. 20 (full strength)
    this.worker?.postMessage(`setoption name Skill Level value ${Math.max(0, Math.min(20, level))}`);
  }

  /** Analyse a position. Resolves with the best move and lines. */
  analyse(fen: string, opts: { depth?: number; movetime?: number; multipv?: number; skill?: number } = {}): Promise<EngineResult> {
    return new Promise<EngineResult>((resolve) => {
      if (!this.worker || this.failed) { resolve({ best: '', lines: [], depth: 0 }); return; }
      this.stop();
      this.current = [];
      this.lastDepth = 0;
      this.resultResolve = resolve;
      this.busy = true;
      const mpv = Math.max(1, Math.min(5, opts.multipv || 1));
      this.worker.postMessage('setoption name MultiPV value ' + mpv);
      this.worker.postMessage('setoption name Skill Level value ' + (opts.skill ?? 20));
      this.worker.postMessage('position fen ' + fen);
      if (opts.movetime) this.worker.postMessage(`go movetime ${opts.movetime}`);
      else this.worker.postMessage(`go depth ${opts.depth || 10}`);
      // safety net
      const ms = (opts.movetime || 2000) + 15000;
      setTimeout(() => {
        if (this.resultResolve === resolve) {
          const r: EngineResult = { best: this.current[0]?.pv?.[0] || '', lines: this.current.slice(), depth: this.lastDepth };
          this.resultResolve = null;
          this.busy = false;
          resolve(r);
        }
      }, ms);
    });
  }

  stop() {
    if (!this.worker) return;
    if (this.busy) { this.worker.postMessage('stop'); this.busy = false; }
  }

  quit() { this.worker?.postMessage('quit'); this.worker = null; }
}

function parseInfo(text: string): EngineLine | null {
  const t = text.split(/\s+/);
  const line: EngineLine = { multipv: 1, depth: 0, pv: [] };
  for (let i = 1; i < t.length; i++) {
    switch (t[i]) {
      case 'depth': line.depth = parseInt(t[++i], 10); break;
      case 'multipv': line.multipv = parseInt(t[++i], 10); break;
      case 'score':
        if (t[i + 1] === 'cp') { line.scoreCp = parseInt(t[i + 2], 10); i += 2; }
        else if (t[i + 1] === 'mate') { line.scoreMate = parseInt(t[i + 2], 10); i += 2; }
        break;
      case 'pv': line.pv = t.slice(i + 1); i = t.length; break;
      default: break;
    }
  }
  return line.pv.length ? line : null;
}

/** Convert an engine score into a human "centipawn-ish" number for evaluation bars. */
export function scoreToCp(l: EngineLine | undefined): number {
  if (!l) return 0;
  if (l.scoreMate !== undefined) return l.scoreMate > 0 ? 10000 - l.scoreMate * 10 : -10000 - l.scoreMate * 10;
  return l.scoreCp || 0;
}

let singleton: ChessEngine | null = null;
export function engine(): ChessEngine {
  if (!singleton) singleton = new ChessEngine();
  return singleton;
}

/* Engine difficulty presets for a 12-year-old learner. */
export const ENGINE_LEVELS = [
  { id: 1, skill: 0, depth: 1, label: { ar: 'مبتدئ جداً', fr: 'Très débutant', en: 'Very beginner' } },
  { id: 2, skill: 3, depth: 2, label: { ar: 'مبتدئ', fr: 'Débutant', en: 'Beginner' } },
  { id: 3, skill: 6, depth: 3, label: { ar: 'سهل', fr: 'Facile', en: 'Easy' } },
  { id: 4, skill: 10, depth: 4, label: { ar: 'متوسط', fr: 'Moyen', en: 'Medium' } },
  { id: 5, skill: 14, depth: 6, label: { ar: 'صعب', fr: 'Difficile', en: 'Hard' } },
  { id: 6, skill: 20, depth: 8, label: { ar: 'قوي', fr: 'Fort', en: 'Strong' } },
];
