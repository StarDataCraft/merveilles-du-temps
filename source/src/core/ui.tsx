import { useState, useSyncExternalStore, type ReactNode } from 'react';
import { narration } from './narration';
import { useStore } from './store';
import { t } from './i18n';
import { NATURES, type Nature } from './types';

const I: Record<string, string> = {
  back: 'M15 5l-7 7 7 7', son: 'M4 10v4h4l5 4V6L8 10H4zM16.5 9a4 4 0 0 1 0 6M19 6.5a8 8 0 0 1 0 11', reg: 'M4 7h10M18 7h2M4 17h2M10 17h10M14 4.5v5M8 14.5v5', aide: 'M9 9a3 3 0 1 1 4.2 2.7c-.9.5-1.2 1-1.2 2.3M12 17.5v.5',
  porte: 'M5 20V11a7 7 0 0 1 14 0v9M3 20h18M12 20v-6', loupe: 'M4 19V8l8-4 8 4v11M9 19v-6h6v6', cadre: 'M4 5h16v14H4zM8 15l3-4 2 2 2-3 2 5', coeur: 'M12 20s-7-4.6-7-10a4 4 0 0 1 7-2.4A4 4 0 0 1 19 10c0 5.4-7 10-7 10z', suite: 'M9 5l7 7-7 7',
};
export const Icon = ({ n }: { n: string }) => <svg className="ic" viewBox="0 0 24 24" aria-hidden="true"><path d={I[n]} fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" /></svg>;

export function Listen({ text, small }: { text: string; small?: boolean }) {
  const st = useSyncExternalStore(narration.subscribe, () => narration.state + '|' + narration.text + '|' + narration.error); const mine = narration.text === text; void st;
  if (mine && narration.error) return <p className="note" role="status">{narration.error}</p>;
  if (!mine || narration.state === 'arret') return <button className={'btn listen' + (small ? ' small' : '')} onClick={() => narration.speak(text)}><Icon n="son" />{t('ecouter')}</button>;
  return <div className="listen-on" role="group" aria-label="Lecture à voix haute"><button className="btn" onClick={() => (narration.state === 'pause' ? narration.resume() : narration.pause())}>{narration.state === 'pause' ? t('reprendre') : t('pause')}</button><button className="btn" onClick={() => narration.repeat()}>{t('repeter')}</button><button className="btn" onClick={() => narration.stop()}>{t('arreter')}</button></div>;
}
export function Top({ titre, sous, c, encre, children }: { titre: string; sous?: string; c?: string; encre?: string; children?: ReactNode }) {
  const { back, go, route } = useStore();
  return <header className="top" style={c ? { background: c, color: encre } : undefined}><div className="bar"><button className="btn ghost" onClick={back}><Icon n="back" />{t('retour')}</button>{route !== 'reglages' && <button className="btn ghost" onClick={() => go('reglages')}><Icon n="reg" />{t('reglages')}</button>}</div><h1>{titre}</h1>{sous && <p className="sous">{sous}</p>}{children}</header>;
}
export const Faits = ({ d }: { d: { t: string; n: Nature }[] }) => <ul className="faits">{d.map((x) => <li key={x.t}><span className={'nat ' + x.n}>{NATURES[x.n]}</span><p>{x.t}</p></li>)}</ul>;
export function Confirm({ label, ask, yes, onYes }: { label: string; ask: string; yes: string; onYes: () => void }) {
  const [o, setO] = useState(false);
  return o ? <div className="confirm" role="alertdialog" aria-label={ask}><p>{ask}</p><div className="row"><button className="btn" onClick={() => setO(false)}>Annuler</button><button className="btn danger" onClick={() => { setO(false); onYes(); }}>{yes}</button></div></div> : <button className="btn" onClick={() => setO(true)}>{label}</button>;
}
