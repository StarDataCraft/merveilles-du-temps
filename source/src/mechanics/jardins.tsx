import { useState } from 'react';
import type { MechProps } from '../core/types';
import { CREOLE, creoleUnhappy, gardenCheck, perspHeight, perspOk, type Creole, type CreoleCfg, type GardenCfg, type PerspCfg, type Plant } from './logic';
import { Check, Options, Stepper, hit, useHint } from './kit';

/* ===== Jardin à la française ===== */
const NOM: Record<Exclude<Plant, ''>, string> = { allee: 'Allée', bassin: 'Bassin', parterre: 'Parterre', if: 'If taillé', bosquet: 'Bosquet', statue: 'Statue' };
export function Plan({ p }: { p: Plant }) {
  return <svg viewBox="0 0 60 60" aria-hidden="true"><rect width="60" height="60" fill={p === 'allee' || !p ? '#e6d3a4' : '#7fa35a'} />{p === 'bassin' && <><ellipse cx="30" cy="30" rx="24" ry="19" fill="#f2ead4" /><ellipse cx="30" cy="30" rx="20" ry="15" fill="#4c9cc4" /><path d="M20 28q5 -4 10 0t10 0" stroke="#fff" strokeWidth="2.5" fill="none" /></>}{p === 'parterre' && <><rect x="6" y="6" width="48" height="48" fill="#cfe0a8" /><path d="M30 30C14 30 12 14 22 12S34 22 30 30C46 30 48 46 38 48S26 38 30 30C30 14 46 12 48 22S38 34 30 30C30 46 14 48 12 38S22 26 30 30" fill="none" stroke="#2f6b3a" strokeWidth="4" /></>}{p === 'if' && <><circle cx="30" cy="30" r="15" fill="#2f6b3a" /><path d="M30 15L30 45M15 30H45" stroke="#1d4827" strokeWidth="2.5" /></>}{p === 'bosquet' && [[18, 18], [42, 18], [18, 42], [42, 42], [30, 30]].map(([x, y]) => <circle key={x + y * 3} cx={x} cy={y} r="13" fill="#285c39" stroke="#17401f" strokeWidth="2" />)}{p === 'statue' && <><rect x="18" y="18" width="24" height="24" fill="#d8d3c8" stroke="#7c766a" strokeWidth="2.5" /><circle cx="30" cy="30" r="7" fill="#fff" stroke="#7c766a" strokeWidth="2.5" /></>}</svg>;
}
export function Perspective({ g }: { g: Plant[][] }) {
  const R = g.length, C = g[0].length, hz = 78, bottom = 236; const Y = (z: number) => hz + (bottom - hz) / (1 + z * 0.62), k = (z: number) => 1 / (1 + z * 0.62); const X = (c: number, z: number) => 180 + (c - C / 2) * 88 * k(z);
  const quad = (r: number, c: number, i = 0) => `M${X(c + i, r + i)} ${Y(r + i)}L${X(c + 1 - i, r + i)} ${Y(r + i)}L${X(c + 1 - i, r + 1 - i)} ${Y(r + 1 - i)}L${X(c + i, r + 1 - i)} ${Y(r + 1 - i)}Z`;
  const items = []; for (let r = R - 1; r >= 0; r--) for (let c = 0; c < C; c++) {
    const p = g[r][c]; const s = k(r + 0.5) * 88, x = X(c + 0.5, r + 0.5), y = Y(r + 0.55), id = `${r}-${c}`;
    items.push(<g key={id}><path d={quad(r, c)} fill={p === 'allee' || !p ? '#e9d6a6' : '#86ab5c'} stroke="#d6bf88" strokeWidth="1" />
      {p === 'bassin' && <><ellipse cx={x} cy={y} rx={s * 0.42} ry={s * 0.42 * (Y(r) - Y(r + 1)) / s} fill="#f5efdd" /><ellipse cx={x} cy={y} rx={s * 0.36} ry={s * 0.34 * (Y(r) - Y(r + 1)) / s} fill="#4c9cc4" /><path d={`M${x} ${y}V${y - s * 0.38}M${x} ${y - s * 0.38}q${s * 0.12} 2 ${s * 0.14} ${s * 0.26}M${x} ${y - s * 0.38}q${-s * 0.12} 2 ${-s * 0.14} ${s * 0.26}`} stroke="#fff" strokeWidth={Math.max(1.2, s * 0.03)} fill="none" /></>}
      {p === 'parterre' && <><path d={quad(r, c, 0.1)} fill="#cfe0a8" stroke="#2f6b3a" strokeWidth={s * 0.05} /><path d={quad(r, c, 0.3)} fill="#d8798f" stroke="#2f6b3a" strokeWidth={s * 0.03} /></>}
      {p === 'if' && <><ellipse cx={x + s * 0.14} cy={y} rx={s * 0.26} ry={s * 0.06} fill="#3d5a2c" opacity=".5" /><path d={`M${x} ${y - s * 0.95}L${x + s * 0.2} ${y}H${x - s * 0.2}Z`} fill="#2f6b3a" /><path d={`M${x} ${y - s * 0.95}L${x + s * 0.2} ${y}H${x + s * 0.03}Z`} fill="#1d4827" /></>}
      {p === 'statue' && <><rect x={x - s * 0.13} y={y - s * 0.3} width={s * 0.26} height={s * 0.3} fill="#cdc6b6" /><path d={`M${x - s * 0.09} ${y - s * 0.3}q${-s * 0.02} ${-s * 0.3} ${s * 0.05} ${-s * 0.38}h${s * 0.08}q${s * 0.08} ${s * 0.1} ${s * 0.05} ${s * 0.38}Z`} fill="#f4f0e6" /><circle cx={x} cy={y - s * 0.76} r={s * 0.075} fill="#f4f0e6" /></>}
      {p === 'bosquet' && <><ellipse cx={x} cy={y} rx={s * 0.46} ry={s * 0.08} fill="#3d5a2c" opacity=".5" />{[-0.24, 0.24, 0].map((d, i) => <g key={i}><path d={`M${x + d * s} ${y}v${-s * 0.6}`} stroke="#5b3d24" strokeWidth={s * 0.06} /><ellipse cx={x + d * s} cy={y - s * (i === 2 ? 0.92 : 0.8)} rx={s * 0.25} ry={s * 0.42} fill={i === 2 ? '#3a7a48' : '#285c39'} /></g>)}</>}
    </g>);
  }
  return <svg viewBox="0 0 360 240" role="img" aria-label="Vue depuis la terrasse"><rect width="360" height="100" fill="#a9d0ea" /><circle cx="286" cy="34" r="14" fill="#fff3c0" /><path d="M0 84C60 60 120 74 180 78S300 62 360 82V100H0Z" fill="#7d9fb0" /><path d={`M0 ${hz + 4}H360V240H0Z`} fill="#9dbb6c" />{items}<path d="M0 236H360" stroke="#e9e2d2" strokeWidth="10" />{Array.from({ length: 19 }, (_, i) => <path key={i} d={`M${i * 20} 240v-14`} stroke="#bdb39c" strokeWidth="6" />)}</svg>;
}
export function Jardin({ cfg, hint, free, init, miss, solve, keep }: MechProps) {
  const c = cfg as GardenCfg; const vide = () => Array.from({ length: c.rows }, () => Array<Plant>(c.cols).fill('')); const [g, setG] = useState<Plant[][]>(init?.g ?? vide()); const [b, setB] = useState<Plant>('allee'); const [mir, setMir] = useState(c.miroir);
  const put = (r: number, k: number, p: Plant = b) => setG(g.map((row, i) => (i !== r ? row : row.map((x, j) => (j === k || (mir && j === c.cols - 1 - k) ? p : x)))));
  useHint(hint, (h) => { if (h === 3) setMir(true); if (h === 4) setG(g.map((row, i) => (i < 2 ? c.sol[i] : row))); if (h === 5) setG(c.sol); });
  const check = () => { const m = gardenCheck(c, g); m ? miss(m) : solve(); };
  return (
    <>
      <div className="stage big" style={{ aspectRatio: '1.5' }}><Perspective g={g} /></div>
      <p className="tip">En haut, la vue depuis la terrasse. En bas, votre plan : la rangée du bas est la plus proche.</p>
      <div className="plan" style={{ gridTemplateColumns: `repeat(${c.cols}, minmax(0, 1fr))` }}>{g.map((_, q) => c.rows - 1 - q).map((r) => g[r].map((p, k) => <button key={`${r}-${k}`} className={(p ? '' : 'vide') + (k === (c.cols - 1) / 2 ? ' axe' : '')} aria-label={`Rangée ${r + 1}, colonne ${k + 1} : ${p ? NOM[p] : 'vide'}`} onClick={() => put(r, k)}>{p && <Plan p={p} />}</button>))}</div>
      <Options label="Éléments du jardin" cols={2} value={b} set={setB} opts={(Object.keys(NOM) as Exclude<Plant, ''>[]).map((p) => ({ v: p as Plant, label: NOM[p], swatch: <Plan p={p} /> }))} />
      <button className="btn" aria-pressed={mir} onClick={() => setMir(!mir)}>{mir ? 'Miroir automatique : activé' : 'Miroir automatique : désactivé'}</button>
      {free ? <div className="row"><button className="btn" onClick={() => setG(vide())}>Effacer</button><button className="btn main" onClick={() => keep({ g })}>Garder cette création</button></div> : <Check onClick={check}>Ouvrir les fenêtres du salon</Check>}
    </>
  );
}

/* ===== Place en perspective ===== */
const COS = ['#2b6e62', '#a83a2c', '#d39a2a', '#3f5f9a', '#7a4a86'];
export const Perso = ({ x, y, h, c, on }: { x: number; y: number; h: number; c: string; on?: boolean }) => <g transform={`translate(${x} ${y}) scale(${h / 100})`}><ellipse cx="10" cy="0" rx="26" ry="5" fill="#201a2b" opacity=".3" /><path d="M-11 0L-7 -40H7L11 0H3L0 -28L-3 0Z" fill="#39333f" /><path d="M-14 -34C-15 -60 -14 -78 -8 -80H8C14 -78 15 -60 14 -34Z" fill={c} stroke={on ? '#fff' : 'none'} strokeWidth="3" /><circle cy="-89" r="9" fill="#e0b48f" /><path d="M-12 -92C-12 -104 12 -104 12 -92Z" fill={c} /></g>;
export function PlaceArt({ c, hs, sel, lines }: { c: PerspCfg; hs: number[]; sel?: number; lines?: boolean }) {
  const hz = c.horizon, vx = 180; const zs = [0, 0.5, 1.1, 1.9, 3, 5, 9]; const Y = (z: number) => hz + (300 - hz) / (1 + z);
  const order = [...c.figs.map((f, i) => ({ ...f, h: hs[i], i })), { ...c.ref, i: -1 }].sort((a, b) => a.sol - b.sol);
  return <svg viewBox="0 0 360 300" role="img" aria-label="Place en perspective"><rect width="360" height={hz} fill="#bcd9e6" /><path d={`M0 ${hz}H360V300H0Z`} fill="#d9b48c" />
    {zs.map((z) => <path key={z} d={`M0 ${Y(z)}H360`} stroke="#b3835a" strokeWidth="2.5" />)}{[-9, -7, -5, -3.4, -2.2, -1.3, -0.45, 0.45, 1.3, 2.2, 3.4, 5, 7, 9].map((k) => <path key={k} d={`M${vx} ${hz}L${vx + k * 90} 300`} stroke="#b3835a" strokeWidth="2.5" />)}
    {[1, -1].map((s) => <g key={s} transform={s === 1 ? undefined : 'translate(360 0) scale(-1 1)'}><path d={`M0 0V${hz + 84}L118 ${hz + 16}V${hz - 52}L0 ${hz - 190}Z`} fill="#eadfca" stroke="#8c6a4a" strokeWidth="2" /><path d={`M0 0L118 ${hz - 52}V${hz - 42}L0 24Z`} fill="#a83a2c" />{[8, 44, 72, 95].map((x, i) => { const w = [27, 20, 16, 13][i], t = (v: number) => hz + (v - hz) * (1 - x / 142); return <path key={x} d={`M${x} ${t(hz + 74)}V${t(hz - 44)}Q${x + w / 2} ${t(hz - 84)} ${x + w} ${t(hz - 40)}V${t(hz + 60)}Z`} fill="#6e5a63" />; })}</g>)}
    <path d={`M150 ${hz + 8}V${hz - 32}H210V${hz + 8}ZM150 ${hz - 32}A30 30 0 0 1 210 ${hz - 32}ZM174 ${hz - 60}h12v-10h-12z`} fill="#c7d3cf" stroke="#5c7a78" strokeWidth="2" /><path d={`M170 ${hz + 8}V${hz - 8}a10 10 0 0 1 20 0V${hz + 8}Z`} fill="#5c7a78" />
    {lines && <><path d={`M0 ${hz}H360`} stroke="#c4002f" strokeWidth="3" strokeDasharray="9 6" /><path d={`M${c.ref.x} ${c.ref.sol}L${vx} ${hz}L${c.ref.x} ${c.ref.sol - c.ref.h}`} stroke="#c4002f" strokeWidth="2" fill="none" opacity=".7" /></>}
    {order.map((f) => <Perso key={f.i} x={f.x} y={f.sol} h={f.h} c={f.i < 0 ? '#201a2b' : COS[f.i]} on={sel === f.i} />)}</svg>;
}
export function Place({ cfg, hint, miss, info, solve }: MechProps) {
  const c = cfg as PerspCfg & { init: number[] }; const [hs, setHs] = useState(c.init); const [sel, setSel] = useState(0); const [lines, setLines] = useState(!c.cache);
  useHint(hint, (h) => { const good = c.figs.map((f) => Math.round(perspHeight(c, f.sol))); if (h === 3) { setLines(true); const k = c.figs.findIndex((_, i) => !perspOk(c, i, hs[i])); if (k >= 0) setSel(k); } if (h === 4) { const k = Math.max(0, c.figs.findIndex((_, i) => !perspOk(c, i, hs[i]))); setHs(hs.map((v, i) => (i === k ? good[i] : v))); setSel(k); } if (h === 5) setHs(good); });
  const check = () => { const w = c.figs.findIndex((_, i) => !perspOk(c, i, hs[i])); if (w < 0) return solve(); setSel(w); miss(`Le personnage ${w + 1} paraît ${hs[w] > perspHeight(c, c.figs[w].sol) ? 'géant' : 'minuscule'} à cette distance. Où devrait arriver sa tête par rapport à l’horizon ?`); };
  return <><div className="stage big" style={{ aspectRatio: '1.2' }}><PlaceArt c={c} hs={hs} sel={sel} lines={lines} /></div>
    <Options label="Personnage" cols={c.figs.length} value={sel} set={setSel} opts={c.figs.map((_, i) => ({ v: i, label: String(i + 1), swatch: <i style={{ background: COS[i] }} /> }))} />
    <Stepper label={`Taille du personnage ${sel + 1}`} value={hs[sel]} min={10} max={190} step={6} show=" " set={(n) => setHs(hs.map((v, i) => (i === sel ? n : v)))} />
    <button className="btn" aria-pressed={lines} onClick={() => { setLines(!lines); if (!lines) info('La ligne rouge est l’horizon : la hauteur de l’œil du peintre.'); }}>{lines ? 'Masquer la ligne d’horizon' : 'Montrer la ligne d’horizon'}</button><Check onClick={check}>Prendre du recul</Check></>;
}

/* ===== Jardin créole ===== */
export function Plante({ p }: { p: Creole }) {
  const V = '#2f7d3f', D = '#1b5429';
  return <svg viewBox="0 0 60 60" aria-hidden="true">{({
    bananier: <><path d="M27 58C26 44 27 34 29 26H33C34 36 35 46 34 58Z" fill="#8a9a4a" />{[-68, -36, 0, 36, 68].map((a) => <path key={a} d="M31 28C24 18 26 6 31 0C36 6 38 18 31 28Z" fill={a % 72 ? V : D} transform={`rotate(${a} 31 28)`} />)}<path d="M34 30q10 2 8 14q-8 0 -8 -14Z" fill="#e8c02e" stroke="#8a6410" /></>,
    tuteur: <><path d="M30 58V14M30 34L18 22M30 28L42 16" stroke="#6b4a33" strokeWidth="5" strokeLinecap="round" />{[[16, 18], [30, 10], [44, 14], [24, 26]].map(([x, y]) => <circle key={x} cx={x} cy={y} r="9" fill="#7fb05a" stroke={D} />)}</>,
    igname: <><path d="M30 58V6" stroke="#6b4a33" strokeWidth="3" /><path d="M30 56C16 48 44 42 30 34S16 22 30 12" stroke={V} strokeWidth="3" fill="none" />{[[18, 46, -30], [42, 38, 30], [18, 26, -20], [42, 16, 30]].map(([x, y, a]) => <path key={y} d="M0 9C-12 0 -8 -10 0 -5C8 -10 12 0 0 9Z" fill={V} stroke={D} transform={`translate(${x} ${y}) rotate(${a})`} />)}</>,
    manioc: <><path d="M30 58V26" stroke="#8a4a3a" strokeWidth="4" />{[-90, -54, -18, 18, 54, 90].map((a) => <path key={a} d="M30 28C26 18 28 10 30 4C32 10 34 18 30 28Z" fill="#4e9a55" stroke={D} transform={`rotate(${a} 30 28)`} />)}<path d="M28 56C20 56 12 60 6 58M32 56C40 56 46 60 54 57" stroke="#b98a5a" strokeWidth="5" strokeLinecap="round" /></>,
    dachine: <>{[[-28, 18, 26], [0, 30, 14], [28, 42, 26]].map(([a, x, y]) => <g key={x}><path d={`M30 58Q30 44 ${x} ${y + 6}`} stroke="#6fa35a" strokeWidth="3" fill="none" /><path d="M0 20C-18 6 -14 -14 -6 -12L0 -4L6 -12C14 -14 18 6 0 20Z" fill={V} stroke={D} strokeWidth="1.5" transform={`translate(${x} ${y}) rotate(${a}) scale(.86)`} /></g>)}</>,
    gingembre: <><path d="M10 54C18 46 24 54 30 48S44 56 52 50" stroke="#cda15c" strokeWidth="9" strokeLinecap="round" fill="none" />{[-20, 0, 20].map((a) => <g key={a} transform={`rotate(${a} 30 48)`}><path d="M30 48V8" stroke={V} strokeWidth="3" />{[14, 22, 30].map((y) => <path key={y} d={`M30 ${y + 6}Q18 ${y + 2} 16 ${y - 6}Q28 ${y - 4} 30 ${y + 6}Q42 ${y + 2} 44 ${y - 6}Q32 ${y - 4} 30 ${y + 6}`} fill="#66a94f" />)}</g>)}</>,
    giraumon: <><path d="M4 50C16 30 40 60 56 36" stroke={V} strokeWidth="3" fill="none" /><ellipse cx="30" cy="42" rx="18" ry="13" fill="#d98a2b" stroke="#7a4610" strokeWidth="2" /><path d="M30 29V55M20 31C16 40 18 50 22 54M40 31C44 40 42 50 38 54" stroke="#7a4610" fill="none" strokeWidth="1.8" />{[[12, 34], [50, 28], [40, 18]].map(([x, y]) => <circle key={x} cx={x} cy={y} r="8" fill={V} />)}</>,
    piment: <><path d="M30 58V24" stroke="#5a7a34" strokeWidth="4" /><circle cx="30" cy="22" r="17" fill={V} />{[[20, 26], [34, 30], [40, 16], [26, 12]].map(([x, y]) => <path key={x} d={`M${x} ${y}c5 0 6 8 1 13c-5 -4 -5 -12 -1 -13Z`} fill="#d3271f" />)}</>,
  } as Record<string, React.ReactNode>)[p]}</svg>;
}
export const PotagerArt = ({ g, cols }: { g: Creole[]; cols: number }) => <div className="plan creole" style={{ gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))` }}>{g.map((p, i) => <span key={i}>{p && <Plante p={p} />}</span>)}</div>;
export function JardinCreole({ cfg, hint, miss, solve }: MechProps) {
  const c = cfg as CreoleCfg; const N = c.rows * c.cols; const kinds = Object.keys(c.lot) as Exclude<Creole, ''>[];
  const [g, setG] = useState<Creole[]>(Array(N).fill('')); const [b, setB] = useState<Creole>(kinds[0]); const [bad, setBad] = useState<number[]>([]);
  const left = (p: Exclude<Creole, ''>) => c.lot[p]! - g.filter((x) => x === p).length;
  const put = (i: number) => { setBad([]); if (g[i]) { setG(g.map((x, k) => (k === i ? '' : x))); return; } if (b && left(b) > 0) { const n = g.map((x, k) => (k === i ? b : x)); setG(n); if (c.lot[b]! - n.filter((x) => x === b).length <= 0) { const nx = kinds.find((p) => c.lot[p]! > n.filter((x) => x === p).length); if (nx) setB(nx); } } };
  useHint(hint, (h) => { if (h === 3) setBad(creoleUnhappy(c, g).map((x) => x.i)); if (h === 4) { setG(c.sol.map((p) => (p === 'bananier' || p === 'tuteur' ? p : ''))); setBad([]); } if (h === 5) { setG(c.sol); setBad([]); } });
  const check = () => { const r = kinds.filter((p) => left(p) > 0); const u = creoleUnhappy(c, g); setBad(u.map((x) => x.i)); if (u.length) return miss(u[0].why); if (r.length) return miss(`Il reste à planter : ${r.map((p) => CREOLE[p].nom.toLowerCase()).join(', ')}.`); solve(); };
  return <><div className="plan creole" style={{ gridTemplateColumns: `repeat(${c.cols}, minmax(0, 1fr))` }}>{g.map((p, i) => { const sh = !p && [i - c.cols, i + c.cols, i % c.cols ? i - 1 : -1, (i + 1) % c.cols ? i + 1 : -1].some((k) => g[k] === 'bananier'); return <button key={i} className={(bad.includes(i) ? 'mark ' : '') + (sh ? 'ombre' : '')} aria-label={`Parcelle ${i + 1} : ${p ? CREOLE[p].nom : sh ? 'vide, à l’ombre' : 'vide, au soleil'}`} onClick={() => put(i)}>{p && <Plante p={p} />}</button>; })}</div>
    <p className="tip">Les parcelles sombres sont à l’ombre d’un bananier. Touchez une plante pour la reprendre.</p>
    <Options label="Plants" cols={1} value={b} set={setB} opts={kinds.map((p) => ({ v: p as Creole, label: `${CREOLE[p].nom} : ${left(p)} à planter`, sub: CREOLE[p].note, swatch: <Plante p={p} />, off: left(p) <= 0 }))} />
    <Check onClick={check}>Laisser passer une saison</Check></>;
}
export { hit };
