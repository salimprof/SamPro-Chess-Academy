import * as React from 'react';
import { useDB, useProfile, store, Profile } from './store';
import { LANGS, Lang, tr, isRTL } from '../i18n/dict';
import { Icon, BrandMark } from './icons';
import { Home } from './screens/Home';
import { LevelView } from './screens/LevelView';
import { LessonPlayer } from './screens/Lesson';
import { findLesson, nextLessonOf } from '../content/levels';
import { setSoundEnabled } from './sound';
import { Settings } from './screens/Settings';
import { Practice } from './screens/Practice';
import { Play } from './screens/Play';
import { Analyze } from './screens/Analyze';
import { Lab } from './screens/Lab';
import { Daily } from './screens/Daily';
import { ProgressScreen } from './screens/Progress';
import { Teacher } from './screens/Teacher';

export type Screen = 'home' | 'learn' | 'lesson' | 'practice' | 'play' | 'analyze' | 'lab' | 'daily' | 'progress' | 'teacher';

const NAV: { id: Screen; icon: string; label: string }[] = [
  { id: 'home', icon: 'home', label: 'nav.home' },
  { id: 'learn', icon: 'learn', label: 'nav.learn' },
  { id: 'practice', icon: 'practice', label: 'nav.practice' },
  { id: 'play', icon: 'play', label: 'nav.play' },
  { id: 'analyze', icon: 'analyze', label: 'nav.analyze' },
  { id: 'lab', icon: 'lab', label: 'nav.lab' },
  { id: 'daily', icon: 'daily', label: 'nav.daily' },
  { id: 'progress', icon: 'progress', label: 'nav.progress' },
  { id: 'teacher', icon: 'teacher', label: 'nav.teacher' },
];

export function App() {
  const db = useDB();
  const profile = useProfile();
  const lang = db.settings.lang as Lang;
  const [screen, setScreen] = React.useState<Screen>('home');
  const [levelN, setLevelN] = React.useState(1);
  const [lessonId, setLessonId] = React.useState<string | null>(null);
  const [playFen, setPlayFen] = React.useState<string | null>(null);
  const [showSettings, setShowSettings] = React.useState(false);
  const [toast, setToast] = React.useState<string | null>(null);
  const [projector, setProjector] = React.useState(false);

  React.useEffect(() => {
    document.documentElement.lang = lang;
    document.documentElement.dir = isRTL(lang) ? 'rtl' : 'ltr';
  }, [lang]);
  React.useEffect(() => { setSoundEnabled(db.settings.sound); }, [db.settings.sound]);
  React.useEffect(() => {
    document.body.classList.toggle('projector', projector);
  }, [projector]);
  React.useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 2600);
    return () => clearTimeout(t);
  }, [toast]);

  const openLesson = (id: string) => { setLessonId(id); setScreen('lesson'); };
  const found = lessonId ? findLesson(lessonId) : null;
  const nextId = lessonId ? nextLessonOf(lessonId) : null;

  const go = (s: Screen) => {
    if (s === 'play') setPlayFen(null);
    setScreen(s);
    if (s === 'learn' && !lessonId) setLevelN(1);
  };

  return (
    <div className="shell">
      <header className="topbar">
        <div className="brand">
          <BrandMark size={36} />
          <div>
            <div className="brand-name">SamPro <b>Chess Academy</b></div>
            <div className="brand-sub">{tr(lang, 'app.desktop')} · {tr(lang, 'app.tagline')}</div>
          </div>
        </div>
        <div className="spacer" />
        <span className="chip"><span className="dot" />{profile.nickname}</span>
        <div className="lang-switch" role="group" aria-label={tr(lang, 'common.language')}>
          {LANGS.map(l => (
            <button key={l.id} aria-pressed={lang === l.id} onClick={() => store.setLang(l.id)}>{l.id.toUpperCase()}</button>
          ))}
        </div>
        <button className="btn icon ghost" title={tr(lang, 'settings.sound')} onClick={() => store.setSettings({ sound: !db.settings.sound })}>
          <Icon name={db.settings.sound ? 'sound' : 'mute'} />
        </button>
        <button className="btn icon ghost" title={tr(lang, 'settings.title')} onClick={() => setShowSettings(true)}>
          <Icon name="settings" />
        </button>
      </header>

      <nav className="rail">
        {NAV.map(n => (
          <button key={n.id} aria-current={screen === n.id ? 'page' : undefined} onClick={() => go(n.id)}>
            <Icon name={n.icon} />
            <span>{tr(lang, n.label)}</span>
          </button>
        ))}
      </nav>

      <main className="main">
        {screen === 'home' && (
          <Home lang={lang} profile={profile}
            onOpenLevel={n => { setLevelN(n); setScreen('learn'); }}
            onOpenLesson={openLesson}
            onDaily={() => setScreen('daily')} />
        )}
        {screen === 'learn' && (
          <LevelView level={levelN} lang={lang} profile={profile}
            onOpenLesson={openLesson} onBack={() => setScreen('home')} />
        )}
        {screen === 'lesson' && found && (
          <LessonPlayer
            key={found.lesson.id}
            lesson={found.lesson}
            lang={lang}
            showLegalSetting={db.settings.showLegal}
            hasNext={!!nextId}
            onExit={() => setScreen('learn')}
            onFinish={(score) => {
              store.recordLesson(found.lesson.id, score, score >= 80 ? 16 : score >= 60 ? 7 : 2);
              setToast(`${tr(lang, 'lesson.masteryScore')}: ${score}%`);
            }}
            onNext={() => nextId && openLesson(nextId)}
          />
        )}
        {screen === 'practice' && <Practice lang={lang} profile={profile} onToast={setToast} />}
        {screen === 'play' && <Play lang={lang} profile={profile} initialFen={playFen} onToast={setToast} onAnalyze={() => setScreen('analyze')} />}
        {screen === 'analyze' && <Analyze lang={lang} profile={profile} onToast={setToast} />}
        {screen === 'lab' && <Lab lang={lang} profile={profile} onToast={setToast} onPlay={(fen: string) => { setPlayFen(fen); setScreen('play'); }} />}
        {screen === 'daily' && <Daily lang={lang} profile={profile} onToast={setToast} onPractice={() => setScreen('practice')} />}
        {screen === 'progress' && <ProgressScreen lang={lang} profile={profile} onOpenLesson={openLesson} />}
        {screen === 'teacher' && <Teacher lang={lang} profile={profile} onToast={setToast} projector={projector} setProjector={setProjector} />}
      </main>

      {showSettings && <Settings lang={lang} db={db} onClose={() => setShowSettings(false)} onToast={setToast} />}
      {toast && <div className="toast">{toast}</div>}
    </div>
  );
}
