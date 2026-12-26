import { useRef, useState } from 'react';
import type { MechProps } from '../core/types';
import { SCALE, bell } from '../core/sound';
import { calm, useHint } from './kit';

const NOTE = ['Do', 'Ré', 'Mi', 'Sol', 'La', 'Do aigu']; const COL = ['#7a3f8f', '#2f5fae', '#1f8276', '#8a8a1c', '#c4701c', '#b3202c'];
interface Cfg { phrases: { nom: string; notes: number[]; trous: number[] }[]; cloches: number; sons?: boolean }
const Bell = ({ i, on }: { i: number; on?: boolean }) => { const k = 1.05 - i * 0.09; return <svg viewBox="0 0 70 70" aria-hidden="true" className={on ? 'ring' : ''}><g transform={`translate(35 34) scale(${k})`}><path d="M0 -30v6" stroke="#201a2b" strokeWidth="5" /><path d="M-26 20C-18 12 -18 -4 -14 -14C-10 -26 10 -26 14 -14C18 -4 18 12 26 20Z" fill={COL[i]} stroke="#201a2b" strokeWidth="2.5" /><path d="M-10 -8C-12 4 -14 10 -17 15" stroke="#fff" strokeWidth="4" opacity=".5" fill="none" strokeLinecap="round" /><circle cy="24" r="6" fill="#201a2b" /></g></svg>; };
export function Portee({ notes, n, sel, at, mark, onPick, trous }: { notes: (number | null)[]; n: number; sel?: number; at?: number; mark?: number[]; onPick?: (i: number) => void; trous?: number[] }) {
  return <div className="portee" style={{ gridTemplateColumns: `repeat(${notes.length}, minmax(0, 1fr))` }}>{notes.map((v, i) => {
    const open = trous?.includes(i); const inner = <>{Array.from({ length: n }, (_, r) => <i key={r} style={v === n - 1 - r ? { background: COL[v], borderColor: '#201a2b' } : undefined} className={v === n - 1 - r ? 'n' : ''} />)}<b>{v === null ? '?' : NOTE[v]}</b></>;
    return open && onPick ? <button key={i} className={`col open${sel === i ? ' on' : ''}${at === i ? ' now' : ''}${mark?.includes(i) ? ' mark' : ''}`} aria-label={`Note ${i + 1} : ${v === null ? 'à trouver' : NOTE[v]}`} onClick={() => onPick(i)}>{inner}</button> : <div key={i} className={`col${at === i ? ' now' : ''}`}>{inner}</div>;
  })}</div>;
}
export function Carillon({ cfg, hint, free, init, miss, solve, keep }: MechProps) {
  const c = cfg as Cfg; const last = c.phrases.length - 1; const g = c.phrases[last];
  const [v, setV] = useState<(number | null)[]>(() => (free ? init?.notes ?? Array(8).fill(null) : g.notes.map((x, i) => (g.trous.includes(i) ? null : x)))); const [sel, setSel] = useState(free ? 0 : g.trous[0]);
  const [now, setNow] = useState<[number, number] | null>(null); const [mark, setMark] = useState<number[]>([]); const [son, setSon] = useState(true); const run = useRef(0);
  const play = (p: number) => { const id = ++run.current; const ns = free || p === last ? v : c.phrases[p].notes; ns.forEach((x, i) => { if (x !== null) bell(SCALE[x], i * 0.55, son); setTimeout(() => { if (run.current === id) setNow([p, i]); }, i * 550); }); setTimeout(() => { if (run.current === id) setNow(null); }, ns.length * 550 + 300); };
  const put = (b: number) => { bell(SCALE[b], 0, son); const n = v.map((x, i) => (i === sel ? b : x)); setV(n); setMark((m) => m.filter((x) => x !== sel)); const next = n.findIndex((x) => x === null); if (next >= 0) setSel(next); else if (free) setSel((sel + 1) % n.length); };
  const wrong = () => g.trous.filter((i) => v[i] !== g.notes[i]);
  useHint(hint, (h) => { if (free) return; if (h === 3) setMark(wrong()); if (h === 4) { const w = wrong().slice(0, Math.ceil(g.trous.length / 2)); setV(v.map((x, i) => (w.includes(i) ? g.notes[i] : x))); } if (h === 5) { setV(g.notes); setMark([]); } });
  const check = () => { const w = wrong(); if (!w.length) { play(last); return solve(); } setMark(w); setSel(w[0]); miss(w.some((i) => v[i] === null) ? 'La phrase n’est pas encore complète.' : 'Presque ! Comparez la forme de cette phrase avec les précédentes.'); };
  return (
    <>
      <div className="phrases">{free ? <div className="phrase"><div className="ph"><b>Votre air</b><button className="btn small" onClick={() => play(0)}>Jouer</button></div><Portee notes={v} n={6} trous={v.map((_, i) => i)} sel={sel} at={now?.[1]} onPick={setSel} /></div>
        : c.phrases.map((p, k) => <div className="phrase" key={k}><div className="ph"><b>{p.nom}</b><button className="btn small" onClick={() => play(k)}>Jouer</button></div><Portee notes={k === last ? v : p.notes} n={c.cloches} trous={k === last ? g.trous : []} sel={sel} mark={k === last ? mark : []} at={now?.[0] === k ? now[1] : undefined} onPick={setSel} /></div>)}</div>
      <p className="tip">Touchez une cloche pour remplir la note choisie. Tout peut se lire sans écouter.</p>
      <div className="bells" style={{ gridTemplateColumns: `repeat(${free ? 6 : c.cloches}, minmax(0, 1fr))` }}>{Array.from({ length: free ? 6 : c.cloches }, (_, i) => <button key={i} onClick={() => put(i)} aria-label={`Cloche ${NOTE[i]}`}><Bell i={i} /><span>{NOTE[i]}</span></button>)}</div>
      <button className="btn" aria-pressed={!son} onClick={() => setSon(!son)}>{son ? 'Couper le son' : 'Remettre le son'}</button>
      {free ? <button className="btn main" disabled={v.every((x) => x === null)} onClick={() => keep({ notes: v })}>Garder cette création</button> : <button className="btn main check" onClick={check}>Faire sonner la réponse</button>}
    </>
  );
}
export { calm };
