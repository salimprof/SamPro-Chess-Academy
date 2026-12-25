import * as React from 'react';
import { DB, store, todayStr } from '../store';
import { LANGS, Lang, tr } from '../../i18n/dict';
import { APP_VERSION } from '../../version';

export function Settings({ lang, db, onClose, onToast }:
  { lang: Lang; db: DB; onClose: () => void; onToast: (s: string) => void }) {
  const [tab, setTab] = React.useState<'general' | 'data' | 'about'>('general');
  const importRef = React.useRef<HTMLInputElement>(null);

  const doExport = () => {
    const blob = new Blob([store.exportAll()], { type: 'application/json' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `sampro-chess-sauvegarde-${todayStr()}.json`;
    a.click();
    onToast(tr(lang, 'common.saved'));
  };
  const doImport = (f: File) => {
    const r = new FileReader();
    r.onload = () => {
      try { store.importAll(String(r.result)); onToast(tr(lang, 'common.done')); }
      catch { onToast(tr(lang, 'common.error')); }
    };
    r.readAsText(f);
  };

  return (
    <div className="modal-back" onClick={onClose}>
      <div className="modal" onClick={e => e.stopPropagation()}>
        <div className="row" style={{ justifyContent: 'space-between' }}>
          <h2>{tr(lang, 'settings.title')}</h2>
          <button className="btn icon ghost" onClick={onClose}>✕</button>
        </div>
        <div className="tabs">
          <button aria-selected={tab === 'general'} onClick={() => setTab('general')}>{tr(lang, 'settings.title')}</button>
          <button aria-selected={tab === 'data'} onClick={() => setTab('data')}>{tr(lang, 'settings.data')}</button>
          <button aria-selected={tab === 'about'} onClick={() => setTab('about')}>{tr(lang, 'settings.about')}</button>
        </div>
        {tab === 'general' && (
          <div>
            <label className="field">{tr(lang, 'settings.language')}</label>
            <div className="row">
              {LANGS.map(l => (
                <button key={l.id} className={`btn sm ${lang === l.id ? 'primary' : 'ghost'}`} onClick={() => store.setLang(l.id)}>{l.label}</button>
              ))}
            </div>
            <label className="field">{tr(lang, 'settings.learner')}</label>
            <div className="row wrap">
              {db.profiles.map(p => (
                <button key={p.id} className={`btn sm ${p.id === db.settings.activeProfile ? 'primary' : 'ghost'}`}
                  onClick={() => store.setActiveProfile(p.id)}>{p.nickname}</button>
              ))}
            </div>
            <div className="gold-rule" />
            <label className="row" style={{ justifyContent: 'space-between' }}>
              <span>{tr(lang, 'settings.showCoords')}</span>
              <button className={`btn sm ${db.settings.coords ? 'primary' : 'ghost'}`} onClick={() => store.setSettings({ coords: !db.settings.coords })}>
                {db.settings.coords ? tr(lang, 'common.yes') : tr(lang, 'common.no')}
              </button>
            </label>
            <label className="row" style={{ justifyContent: 'space-between', marginTop: 8 }}>
              <span>{tr(lang, 'settings.showLegal')}</span>
              <button className={`btn sm ${db.settings.showLegal ? 'primary' : 'ghost'}`} onClick={() => store.setSettings({ showLegal: !db.settings.showLegal })}>
                {db.settings.showLegal ? tr(lang, 'common.yes') : tr(lang, 'common.no')}
              </button>
            </label>
            <label className="row" style={{ justifyContent: 'space-between', marginTop: 8 }}>
              <span>{tr(lang, 'settings.sound')}</span>
              <button className={`btn sm ${db.settings.sound ? 'primary' : 'ghost'}`} onClick={() => store.setSettings({ sound: !db.settings.sound })}>
                {db.settings.sound ? tr(lang, 'sound.on') : tr(lang, 'sound.off')}
              </button>
            </label>
          </div>
        )}
        {tab === 'data' && (
          <div className="col">
            <p className="small muted">{tr(lang, 'teacher.dataNote')}</p>
            <div className="row wrap">
              <button className="btn sm" onClick={doExport}>{tr(lang, 'settings.exportData')}</button>
              <button className="btn sm" onClick={() => importRef.current?.click()}>{tr(lang, 'settings.importData')}</button>
              <input ref={importRef} type="file" accept="application/json" className="hidden"
                onChange={e => e.target.files?.[0] && doImport(e.target.files[0])} />
              <button className="btn sm" style={{ borderColor: 'rgba(217,83,79,.6)' }}
                onClick={() => { if (confirm(tr(lang, 'settings.confirmResetAll'))) { store.wipe(); onToast(tr(lang, 'common.done')); } }}>
                {tr(lang, 'settings.resetAll')}
              </button>
            </div>
          </div>
        )}
        {tab === 'about' && (
          <div className="col small">
            <div className="stat"><span>{tr(lang, 'settings.version')}</span><b>{APP_VERSION}</b></div>
            <div className="stat"><span>{tr(lang, 'settings.engine')}</span><b>Stockfish 10 (asm.js, GPLv3)</b></div>
            <div className="stat"><span>{tr(lang, 'common.about')}</span><b>SamPro Chess Academy — Salim El Mokhtar</b></div>
            <p className="muted">{tr(lang, 'settings.engineNote')}</p>
            <p className="muted">{tr(lang, 'settings.offline')}</p>
            <p className="muted">{tr(lang, 'settings.rulesNote')}</p>
            <p className="tiny muted">FIDE Handbook E.01 (2023) — handbook.fide.com/chapter/e012023</p>
            <p className="tiny muted">Stockfish : github.com/niklasf/stockfish.js · licence GPLv3 (voir LICENCES/).</p>
          </div>
        )}
      </div>
    </div>
  );
}
