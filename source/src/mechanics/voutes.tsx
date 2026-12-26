import { useState } from 'react';
import type { MechProps } from '../core/types';
import { nef, nefCheck, type Nef, type NefCfg } from './logic';
import { Check, Options, Stepper, useHint } from './kit';

export function NefArt({ s, tilt = 0 }: { s: Nef; tilt?: number }) {
  const H = 62 + s.haut * 26, w = s.mur === 'epais' ? 24 : 12, top = 270 - H, L = 128, R = 232, r = nef(s), a = 14 + r.poussee * 26;
  const arc = s.arc === 'plein' ? `M${L} ${top}A52 52 0 0 1 ${R} ${top}` : `M${L} ${top}Q${L + 4} ${top - 52} 180 ${top - 74}Q${R - 4} ${top - 52} ${R} ${top}`; const apex = s.arc === 'plein' ? top - 52 : top - 74;
  const bh = s.baie === 'grande' ? H * 0.62 : H * 0.26;
  const side = (k: 1 | -1) => (
    <g transform={k === 1 ? undefined : 'translate(360 0) scale(-1 1)'}>
      <g transform={`rotate(${-tilt} ${L} 270)`}>
        <rect x={L - w} y={top - 6} width={w} height={H + 6} fill="#d9cfb8" stroke="#6d6350" strokeWidth="2" />
        <rect x={L - w + 2} y={top + 10} width={w - 4} height={bh} rx="3" fill="#3b6fc0" /><path d={`M${L} ${top + 12}L${L + 60} ${top + 72 + bh}V${top + 92 + bh}L${L} ${top + 10 + bh}Z`} fill="#ffe9a8" opacity={s.baie === 'grande' ? 0.55 : 0.3} />
        {s.appui === 'contrefort' && <path d={`M${L - w} ${top + 20}L${L - w - 16} ${top + 40}V270H${L - w}Z`} fill="#c4b798" stroke="#6d6350" strokeWidth="2" />}
        {s.appui === 'arcboutant' && <><rect x="52" y={top + 6} width="20" height={264 - top} fill="#c4b798" stroke="#6d6350" strokeWidth="2" /><path d={`M52 ${top + 6}L62 ${top - 16}L72 ${top + 6}Z`} fill="#c4b798" stroke="#6d6350" strokeWidth="2" /><path d={`M72 ${top + 34}Q${L - w - 22} ${top + 24} ${L - w} ${top - 2}V${top + 14}Q${L - w - 18} ${top + 44} 72 ${top + 54}Z`} fill="#d9cfb8" stroke="#6d6350" strokeWidth="2" /></>}
      </g>
      <path d={`M${L - w - 4} ${top - 14}h${-a}m0 0l9 -7m-9 7l9 7`} stroke="#b3202c" strokeWidth="5" fill="none" strokeLinecap="round" strokeLinejoin="round" />
    </g>
  );
  return (
    <svg viewBox="0 0 360 300" role="img" aria-label="Coupe de la nef">
      <rect width="360" height="300" fill="#cfd9ea" /><path d="M0 230L40 214 70 226 110 210H260L300 224 330 212 360 226V300H0Z" fill="#a9b6cf" />
      <path d={`M${L} 270V${top}${arc.slice(arc.indexOf(s.arc === 'plein' ? 'A' : 'Q'))}V270Z`} fill="#efe6d2" />
      <path d={`M${L - w - 6} ${top - 4}L180 ${apex - 26}L${R + w + 6} ${top - 4}`} fill="none" stroke="#4f5a75" strokeWidth="7" strokeLinejoin="round" />
      {side(1)}{side(-1)}
      <path d={arc} fill="none" stroke="#8d7f63" strokeWidth="11" /><path d={arc} fill="none" stroke="#e9dfc8" strokeWidth="6" />
      <rect y="270" width="360" height="30" fill="#7c7360" />
      <g transform="translate(176 270)"><circle cy="-22" r="4" fill="#201a2b" /><path d="M-5 0L-4 -16h8L5 0Z" fill="#201a2b" /></g>
    </svg>
  );
}
const T = { arc: ['Forme de l’arc', [['plein', 'Plein cintre'], ['brise', 'Brisé']]], mur: ['Murs', [['epais', 'Épais'], ['mince', 'Minces']]], appui: ['Appui extérieur', [['aucun', 'Aucun'], ['contrefort', 'Contrefort'], ['arcboutant', 'Arc-boutant']]], baie: ['Fenêtres', [['petite', 'Petites'], ['grande', 'Grandes']]] } as const;
export function Voutes({ cfg, hint, miss, info, solve }: MechProps) {
  const c = cfg as NefCfg; const [s, setS] = useState<Nef>(c.init); const [tilt, setTilt] = useState(0); const [tab, setTab] = useState<keyof typeof T>('arc'); const r = nef(s);
  const up = (p: Partial<Nef>) => { setS({ ...s, ...p }); setTilt(0); };
  useHint(hint, (h) => { if (h === 3) setTab('appui'); if (h === 4) up({ arc: c.sol.arc, appui: c.sol.appui }); if (h === 5) up(c.sol); });
  const check = () => { const m = nefCheck(c, s); if (!m) return solve(); if (!r.stable) setTilt(7); miss(m); };
  return (
    <>
      <div className="stage"><NefArt s={s} tilt={tilt} /></div>
      <div className="jauges"><Jauge n="Poussée des voûtes" v={r.poussee / 1.6} c="#b3202c" /><Jauge n="Résistance" v={Math.max(0, r.resist) / 1.6} c="#1f4fa8" /><Jauge n="Lumière" v={r.lumiere / 5} c="#b98500" cible={c.lumiere / 5} /></div>
      <div className="pills" role="tablist">{(Object.keys(T) as (keyof typeof T)[]).map((k) => <button key={k} role="tab" aria-selected={tab === k} className="btn pill" onClick={() => setTab(k)}>{T[k][0]}</button>)}</div>
      <Options label={T[tab][0]} value={s[tab] as string} set={(v) => up({ [tab]: v } as any)} opts={T[tab][1].map(([v, label]) => ({ v: v as string, label }))} />
      <Stepper label="Hauteur" value={s.haut} min={1} max={4} set={(haut) => up({ haut })} />
      <Check onClick={check}>Retirer les échafaudages</Check>
    </>
  );
}
export const Jauge = ({ n, v, c, cible }: { n: string; v: number; c: string; cible?: number }) => (
  <div className="jauge"><span>{n}</span><div><i style={{ width: `${Math.min(100, v * 100)}%`, background: c }} />{cible !== undefined && <b style={{ left: `${Math.min(100, cible * 100)}%` }} title="Souhait" />}</div></div>
);
