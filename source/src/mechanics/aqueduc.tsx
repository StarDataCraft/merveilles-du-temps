import { useState } from 'react';
import type { MechProps } from '../core/types';
import { flow, solveAqueduc, type AqueducCfg } from './logic';
import { Check, useHint } from './kit';

export function AqueducArt({ c, h, water, sel, bad }: { c: AqueducCfg; h: number[]; water: number; sel?: number; bad?: number }) {
  const n = c.n + 2, W = 360, dx = W / (n - 1), U = 15, base = 246, Y = (v: number) => base - v * U; const all = [c.start, ...h, c.end];
  const g = c.ground; const terrain = `M0 ${Y(g[0])}` + g.slice(1).map((v, i) => `C${(i + 0.5) * dx} ${Y(g[i])} ${(i + 0.5) * dx} ${Y(v)} ${(i + 1) * dx} ${Y(v)}`).join('') + `V300H0Z`;
  return (
    <svg viewBox="0 0 360 300" role="img" aria-label="Coupe de l’aqueduc">
      <rect width="360" height="300" fill="#bfe0ea" /><path d="M0 150C60 110 110 140 180 120S300 90 360 118V300H0Z" fill="#a8bf9d" />
      {all.slice(1).map((v, i) => {
        const x0 = i * dx, x1 = (i + 1) * dx, y0 = Y(all[i]), y1 = Y(v), gy = Math.max(Y(g[i]), Y(g[i + 1])), arcs = 2, w = dx / arcs;
        return <g key={i}><path d={`M${x0} ${y0 + 6}L${x1} ${y1 + 6}V${Math.max(gy, y1 + 6)}H${x0}Z`} fill="#dcb878" />
          {Array.from({ length: arcs }, (_, k) => { const ax = x0 + k * w + 5, bx = x0 + (k + 1) * w - 5, top = y0 + (y1 - y0) * ((k + 0.5) / arcs) + 18; return gy > top + 22 ? <path key={k} d={`M${ax} ${gy + 4}V${top + 14}A${(bx - ax) / 2} ${Math.min(16, (bx - ax) / 2)} 0 0 1 ${bx} ${top + 14}V${gy + 4}Z`} fill="#a9c9b9" stroke="#a87f42" strokeWidth="2" /> : null; })}
        </g>;
      })}
      <path d={terrain} fill="#7d8f4e" /><path d={terrain} fill="none" stroke="#56683a" strokeWidth="4" />
      <path d={'M' + all.map((v, i) => `${i * dx} ${Y(v) + 3}`).join('L')} fill="none" stroke="#7a5a2e" strokeWidth="13" strokeLinejoin="round" /><path d={'M' + all.map((v, i) => `${i * dx} ${Y(v) + 1}`).join('L')} fill="none" stroke="#f0dcae" strokeWidth="8" strokeLinejoin="round" />
      {water > 0 && <path d={'M' + all.slice(0, water + 1).map((v, i) => `${i * dx} ${Y(v) + 1}`).join('L')} fill="none" stroke="#1f7fb5" strokeWidth="6" strokeLinejoin="round" pathLength="1" className="flowing" />}
      {bad !== undefined && <circle cx={(bad - 0.5) * dx} cy={(Y(all[bad - 1]) + Y(all[bad])) / 2} r="17" fill="none" stroke="#a8201a" strokeWidth="5" />}
      {h.map((v, i) => <g key={i} transform={`translate(${(i + 1) * dx} ${Y(v) - 20})`}><circle r="14" fill={sel === i ? '#201a2b' : '#fff'} stroke="#201a2b" strokeWidth="2.5" /><text y="6" textAnchor="middle" fontSize="17" fontWeight="700" fill={sel === i ? '#fff' : '#201a2b'}>{i + 1}</text></g>)}
      <path d={`M0 ${Y(c.start) - 26}q14 -4 16 14v18H0Z`} fill="#5f7f92" /><g transform={`translate(338 ${Y(c.end) - 26})`}><path d="M-6 24V6L10 -6 26 6V24Z" fill="#a13c2c" /><path d="M-10 8L10 -8 30 8" fill="none" stroke="#6b2118" strokeWidth="4" /></g>
    </svg>
  );
}
export function Aqueduc({ cfg, hint, miss, info, solve }: MechProps) {
  const c = cfg as AqueducCfg; const [h, setH] = useState(c.init); const [sel, setSel] = useState(0); const [water, setWater] = useState(0); const [bad, setBad] = useState<number>(); const [ok, setOk] = useState(false);
  const set = (i: number, d: number) => { setH((x) => x.map((v, k) => (k === i ? Math.max(0, Math.min(c.max, v + d)) : v))); setWater(0); setBad(undefined); setOk(false); };
  useHint(hint, (l) => {
    const s = solveAqueduc(c)!;
    if (l === 3) { const r = flow(c, h); setBad(r.ok ? undefined : r.at); }
    if (l === 4) { const k = h.findIndex((v, i) => v !== s[i]); setH(h.map((v, i) => (i <= k + 1 ? s[i] : v))); setBad(undefined); }
    if (l === 5) { setH(s); setBad(undefined); }
  });
  const run = () => {
    const r = flow(c, h); setWater(r.ok ? c.n + 1 : r.at - 1); setBad(r.ok ? undefined : r.at);
    if (r.ok) { setOk(true); info('L’eau arrive en ville, au seul moyen de la pente !'); return; }
    miss(r.why === 'monte' ? 'L’eau s’arrête : elle ne remonte pas toute seule. Regardons la partie entourée.' : r.why === 'stagne' ? 'L’eau stagne là où le canal est plat.' : 'La pente est trop forte : l’eau rapide abîmerait le canal.');
  };
  const all = [c.start, ...h, c.end];
  return (
    <>
      <div className="stage"><AqueducArt c={c} h={h} water={water} sel={sel} bad={bad} /></div>
      <p className="tip">Niveaux du canal : {all.join(' · ')}</p>
      <div className="pills" role="radiogroup" aria-label="Pile à régler">{h.map((_, i) => <button key={i} role="radio" aria-checked={sel === i} className="btn sq" onClick={() => setSel(i)}>{i + 1}</button>)}</div>
      {c.fixed?.[sel] !== undefined ? <p className="ask">Pile {sel + 1} : posée sur le rocher, elle ne bouge pas (niveau {h[sel]}).</p> :
        <div className="stepper"><span className="lab">Pile {sel + 1}</span><button className="btn sq" aria-label="Abaisser" onClick={() => set(sel, -1)}>−</button><output>{h[sel]}</output><button className="btn sq" aria-label="Élever" onClick={() => set(sel, 1)}>+</button></div>}
      {ok ? <button className="btn main check" onClick={solve}>Découvrir l’histoire</button> : <Check onClick={run}>Ouvrir la vanne</Check>}
    </>
  );
}
