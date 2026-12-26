import { useState } from 'react';
import type { MechProps } from '../core/types';
import { River } from '../art/landscape';
import { balloon, ochre, pinhole, type LabState } from './logic';
import { Options, useHint } from './kit';

/** ScientificExperimentEngine : hypothèse, essais comparés, conclusion. Le contenu vient de la configuration du niveau. */
export interface LabCfg {
  question: string; hypotheses: { id: string; t: string }[];
  vars: { id: string; nom: string; opts: { v: number; label: string }[] }[]; init: LabState; min: number;
  conclusion: string; reponses: { id: string; t: string; ok?: boolean; why?: string }[]; demo: LabState[];
}
const mixc = (a: string, b: string, k: number) => '#' + [1, 3, 5].map((i) => Math.round(parseInt(a.slice(i, i + 2), 16) * (1 - k) + parseInt(b.slice(i, i + 2), 16) * k).toString(16).padStart(2, '0')).join('');
export const ochreColor = (s: LabState) => { const k = ochre(s); return k < 0 ? '#26221f' : mixc('#d9a03a', '#9c2f1e', k); };
const nomOcre = (s: LabState) => { const k = ochre(s); return k < 0 ? 'noir' : k === 0 ? 'jaune' : k < 0.6 ? 'orangé' : k < 1 ? 'rouge orangé' : 'rouge'; };

export const LAB: Record<string, { art: (s: LabState, run: boolean) => React.ReactNode; dire: (s: LabState) => string }> = {
  ocres: {
    dire: (s) => `${['Ocre jaune', 'Ocre rouge', 'Charbon'][s.pigment ?? 0]}, ${s.temp} °C, ${s.duree ? 'chauffe longue' : 'chauffe courte'} : ${nomOcre(s)}.`,
    art: (s, run) => <svg viewBox="0 0 360 230" role="img" aria-label="Foyer et pigment"><rect width="360" height="230" fill="#3a2620" /><path d="M0 160C80 140 280 146 360 164V230H0Z" fill="#6b4632" /><ellipse cx="116" cy="178" rx="76" ry="20" fill="#241613" />{[[60, 184], [84, 194], [118, 198], [152, 194], [176, 182]].map(([x, y]) => <ellipse key={x} cx={x} cy={y} rx="17" ry="11" fill="#8d8078" stroke="#241613" strokeWidth="2" />)}
      {run && s.temp > 20 && [0, 1, 2].map((i) => <path key={i} className="flame" style={{ animationDelay: `${i * 0.2}s` }} d={`M${92 + i * 24} 178C${72 + i * 24} ${150 - s.temp / 18} ${96 + i * 24} ${140 - s.temp / 10} ${92 + i * 24} ${118 - s.temp / 9}C${116 + i * 24} ${140 - s.temp / 12} ${112 + i * 24} 156 ${92 + i * 24} 178Z`} fill={['#f08a24', '#f8c23a', '#e2571c'][i]} />)}
      <path d="M70 150H162L152 172H80Z" fill="#a08c7c" stroke="#241613" strokeWidth="2.5" /><path d="M78 150Q116 128 154 150Z" fill={run ? ochreColor(s) : ['#d9a03a', '#9c2f1e', '#26221f'][s.pigment ?? 0]} style={{ transition: 'fill 1.2s' }} />
      <path d="M214 34C260 20 330 30 344 60S330 140 290 146 210 120 206 90 200 42 214 34Z" fill="#cbb79a" /><path d="M232 104C240 78 262 72 284 76L304 60 312 68 324 78 316 86 304 88 298 120H290L286 100 256 102 252 122H244L242 104Z" fill={run ? ochreColor(s) : 'none'} stroke="#7a6248" strokeWidth="2.5" strokeDasharray={run ? undefined : '6 4'} style={{ transition: 'fill 1.4s' }} /></svg>,
  },
  montgolfiere: {
    dire: (s) => { const b = balloon(s); return `Air à ${s.temp} °C, ${s.volume.toLocaleString('fr-FR')} m³${s.fumee !== undefined ? (s.fumee ? ', feu fumant' : ', feu clair') : ''} : porte ${b.lift} kg pour un poids de ${b.poids} kg. ${b.vole ? 'Le ballon s’élève.' : 'Il reste au sol.'}`; },
    art: (s, run) => { const b = balloon(s), k = 0.68 + (s.volume - 800) / 1400 * 0.3, up = run ? (b.vole ? Math.min(74, 26 + (b.lift - b.poids) / 5) : 0) : 0; return <svg viewBox="0 0 360 290" role="img" aria-label="Ballon à air chaud"><rect width="360" height="290" fill="#a9d3ec" /><path d="M30 60q20 -22 44 -6q24 -14 34 8q14 8 0 14H34q-16 -4 -4 -16ZM262 96q16 -18 36 -5q20 -11 28 7q12 7 0 12H266q-13 -4 -4 -14Z" fill="#fff" opacity=".85" /><path d="M0 240C90 224 270 226 360 242V290H0Z" fill="#8fae5e" /><path d="M20 240V214H70V206L84 194 98 206V214H148V240Z" fill="#e8dcc2" stroke="#8c7a5a" strokeWidth="2" />
      <g style={{ transform: `translateY(${-up}px)`, transition: 'transform 2.4s ease-in-out' }}><g transform={`translate(214 236) scale(${k})`}><path d="M-22 -26C-34 -52 -84 -92 -84 -138C-84 -196 -40 -222 0 -222S84 -196 84 -138C84 -92 34 -52 22 -26Z" fill="#2f63b5" stroke="#182f5a" strokeWidth="3" /><path d="M-10 -26C-16 -60 -44 -90 -44 -138C-44 -190 -20 -222 0 -222S44 -190 44 -138C44 -90 16 -60 10 -26Z" fill="#e8b93c" stroke="#182f5a" strokeWidth="2" /><path d="M-82 -150Q0 -118 82 -150V-128Q0 -96 -82 -128Z" fill="#f4ead2" stroke="#182f5a" strokeWidth="2" />{[-60, -30, 0, 30, 60].map((x) => <circle key={x} cx={x} cy={-117 + Math.abs(x) * -0.22} r="6" fill="#b3202c" />)}{s.fumee ? <path d="M-8 -40q-12 -22 4 -40t0 -40M10 -44q12 -20 0 -44" stroke="#555" strokeWidth="6" opacity=".55" fill="none" strokeLinecap="round" /> : null}<path d="M-7 -20C-12 -34 -2 -38 0 -50C4 -38 12 -34 7 -20Z" fill="#f08a24" /><path d="M-26 -22H26L20 0H-20Z" fill="#a8743f" stroke="#4d3410" strokeWidth="2.5" />{s.charge >= 60 && s.charge < 120 && <g><ellipse cx="-6" cy="-26" rx="10" ry="6" fill="#fff" stroke="#4d3410" strokeWidth="1.5" /><circle cx="6" cy="-30" r="4" fill="#39333f" /><path d="M14 -22q-2 -9 5 -12l3 3 4 1 -4 2q-1 4 -3 6Z" fill="#c4701c" /></g>}{s.charge >= 120 && [-11, 11].map((x) => <g key={x}><circle cx={x} cy="-36" r="6" fill="#e0b48f" /><path d={`M${x - 8} -22v-7q8 -5 16 0v7Z`} fill="#6a2140" /></g>)}</g></g></svg>; },
  },
  'chambre-noire': {
    dire: (s) => { const p = pinhole(s); return `Trou ${['', 'fin', 'moyen', 'large'][s.trou]}, écran ${s.dist ? 'loin' : 'près'} : image ${p.flou < 1.4 ? 'nette' : p.flou < 2.8 ? 'un peu floue' : 'très floue'}, ${p.lum < 0.3 ? 'sombre' : p.lum < 1 ? 'assez claire' : 'lumineuse'}, renversée.`; },
    art: (s, run) => { const p = pinhole(s), L = Math.min(1, 0.3 + p.lum * 0.42), sx = s.dist ? 320 : 262, h = 34 * p.taille; const n = s.trou * 2 + 1; return <svg viewBox="0 0 360 250" role="img" aria-label="Chambre noire"><rect width="360" height="250" fill="#e6e1ee" /><path d="M0 168H150V250H0Z" fill="#a9b98a" /><rect x="150" y="34" width="190" height="150" fill="#1b1626" stroke="#6b4a33" strokeWidth="6" /><path d={`M150 ${106 - s.trou * 2.6}V${112 + s.trou * 2.6}`} stroke="#fff" strokeWidth="7" />
      <g transform="translate(46 168)"><path d="M-4 0V-40H4V0Z" fill="#5b3d24" /><path d="M0 -106C24 -90 26 -48 0 -32C-26 -48 -24 -90 0 -106Z" fill="#3f8a4c" /></g><circle cx="100" cy="34" r="14" fill="#f3b72e" />
      {run && <><path d={`M46 62L150 109L${sx} ${109 + h}`} stroke="#e0452b" strokeWidth="2.4" fill="none" /><path d={`M46 166L150 109L${sx} ${109 - h}`} stroke="#2f63b5" strokeWidth="2.4" fill="none" />
        <g opacity={L}>{Array.from({ length: n }, (_, i) => { const o = (i - (n - 1) / 2) * p.flou * 2.3; return <g key={i} opacity={1 / n + 0.12} transform={`translate(${sx} ${109 + o}) scale(.2 ${p.taille * 0.64})`}><path d="M-6 -53V-14H6V-53Z" fill="#a8743f" /><path d="M0 53C34 38 36 -4 0 -20C-36 -4 -34 38 0 53Z" fill="#7fe08f" /></g>; })}</g></>}<path d={`M${sx + 5} 48V172`} stroke="#d8d2e6" strokeWidth="5" />
      <g transform="translate(110 196)"><rect width="150" height="48" rx="4" fill="#120e1b" />{run && <svg x="4" y="3" width="142" height="42" viewBox="0 0 142 42"><g opacity={L}>{Array.from({ length: n }, (_, i) => <g key={i} opacity={i ? 1 / (i + 1) : 1} transform={`translate(${71 + (i - (n - 1) / 2) * p.flou * 2.6} ${21 + (i % 2 ? 1 : -1) * p.flou * (i ? 1 : 0)}) scale(${p.taille * 0.3})`}><path d="M-5 -56V-14H5V-56Z" fill="#a8743f" /><path d="M0 52C34 38 36 -4 0 -20C-36 -4 -34 38 0 52Z" fill="#7fe08f" /></g>)}</g></svg>}</g><text x="102" y="226" textAnchor="end" fontSize="17" fontWeight="600" fill="#201a2b">Sur l’écran</text></svg>; },
  },
};
export function Labo({ level, cfg, hint, miss, info, solve }: MechProps) {
  const c = cfg as LabCfg; const L = LAB[level.id]; const [hyp, setHyp] = useState<string | null>(null); const [s, setS] = useState<LabState>(c.init); const [run, setRun] = useState(false); const [log, setLog] = useState<string[]>([]); const [rep, setRep] = useState<string | null>(null); const [tab, setTab] = useState(c.vars[0].id);
  const add = (xs: LabState[]) => setLog((l) => [...new Set([...l, ...xs.map(L.dire)])]);
  useHint(hint, (h) => { if (h >= 2 && !hyp) setHyp('?'); if (h === 4) { add(c.demo.slice(0, 1)); setS(c.demo[0]); setRun(true); } if (h === 5) { add(c.demo); setS(c.demo[c.demo.length - 1]); setRun(true); setRep(c.reponses.find((r) => r.ok)!.id); } });
  if (!hyp) return <><div className="stage">{L.art(s, false)}</div><p className="ask">{c.question}</p><p className="tip">Une hypothèse n’a pas besoin d’être juste : elle sert à commencer.</p><Options label="Hypothèses" cols={1} value={null} set={(v) => { setHyp(v as string); info('Votre hypothèse est notée. Mettons-la à l’épreuve.'); }} opts={[...c.hypotheses.map((x) => ({ v: x.id, label: x.t })), { v: '?', label: 'Je préfère observer d’abord' }]} /></>;
  const v = c.vars.find((x) => x.id === tab)!; const ready = log.length >= c.min;
  const concl = () => { const r = c.reponses.find((x) => x.id === rep); if (!r) return miss('Choisissez la conclusion qui vous semble la plus juste.'); r.ok ? solve() : miss(r.why ?? 'Comparons encore deux essais.'); };
  return <>
    <div className="stage">{L.art(s, run)}</div>
    <div className="pills" role="tablist">{c.vars.map((x) => <button key={x.id} role="tab" aria-selected={tab === x.id} className="btn pill" onClick={() => setTab(x.id)}>{x.nom}</button>)}</div>
    <Options label={v.nom} cols={v.opts.length > 2 ? v.opts.length : 2} value={s[tab]} set={(n) => { setS({ ...s, [tab]: n }); setRun(false); }} opts={v.opts} />
    <button className="btn main" onClick={() => { setRun(true); add([s]); }}>Faire l’essai</button>
    {log.length > 0 && <><h3 className="h3">Carnet d’observations</h3><ol className="carnet">{log.map((l) => <li key={l}>{l}</li>)}</ol></>}
    {ready ? <><p className="ask">{c.conclusion}</p><Options label="Conclusion" cols={1} value={rep} set={setRep} opts={c.reponses.map((r) => ({ v: r.id, label: r.t }))} /><button className="btn main check" onClick={concl}>Conclure</button>{hyp !== '?' && <p className="tip">Votre hypothèse de départ : « {c.hypotheses.find((x) => x.id === hyp)?.t} »</p>}</> : <p className="tip">Encore {c.min - log.length} essai{c.min - log.length > 1 ? 's' : ''} à comparer avant de conclure. Changez une seule chose à la fois.</p>}</>;
}
export { River };
