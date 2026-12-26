import { useEffect, useMemo, useRef, useState } from 'react';
import type { MechProps } from '../core/types';
import { Curio, CURIOS } from '../art/curios';
import { angDiff, bearing, cardRow, colorDist, digits, gearCheck, optical, pasc, pascMoves, robotRun, train, type Cmd, type GearCfg, type Pt, type RobotCfg, type Wheel } from './logic';
import { Check, Options, calm, useHint } from './kit';

/* ===== Pascaline ===== */
export function PascArt({ d }: { d: number[] }) { return <div className="pasc-dig">{d.slice().reverse().map((x, i) => <b key={i}>{x}</b>)}</div>; }
export function Pascaline({ cfg, hint, miss, info, solve }: MechProps) {
  const { de, vers, len } = cfg as { de: number; vers: number; len: number }; const [d, setD] = useState(digits(de, len)); const [n, setN] = useState(0); const [show, setShow] = useState(false);
  const val = d.reduce((s, x, i) => s + x * 10 ** i, 0); const reste = pascMoves(val, vers, len); const NOMS = ['unités', 'dizaines', 'centaines', 'milliers'];
  const turn = (w: number) => { const r = pasc(d, w); setD(r); setN(n + 1); if (d[w] === 9) info(w === len - 1 ? 'La dernière roue revient à zéro : la retenue sort de la machine.' : 'La roue passe de 9 à 0, et entraîne sa voisine de gauche : c’est la retenue.'); };
  useHint(hint, (h) => { if (h >= 3) setShow(true); if (h === 4) { let r = d; for (let i = 0; i < reste[0]; i++) r = pasc(r, 0); setD(r); } if (h === 5) setD(digits(vers, len)); });
  return <>
    <div className="pasc"><div className="cible"><span>Nombre à atteindre</span><b>{String(vers).padStart(len, '0')}</b></div><PascArt d={d} />
      <div className="roues" style={{ gridTemplateColumns: `repeat(${len}, minmax(0,1fr))` }}>{d.map((_, i) => len - 1 - i).map((w) => <button key={w} onClick={() => turn(w)} aria-label={`Tourner la roue des ${NOMS[w]} d’un cran`}><svg viewBox="0 0 100 100" aria-hidden="true"><g style={{ transform: `rotate(${-d[w] * 36}deg)`, transformOrigin: '50px 50px', transition: 'transform .25s' }}><circle cx="50" cy="50" r="46" fill="#c89a3e" stroke="#4d3410" strokeWidth="3" />{Array.from({ length: 10 }, (_, i) => <g key={i} transform={`rotate(${i * 36} 50 50)`}><path d="M50 6V34" stroke="#4d3410" strokeWidth="5" /></g>)}</g><circle cx="50" cy="50" r="15" fill="#f1dfae" stroke="#4d3410" strokeWidth="3" /><path d="M43 50h14m-5 -5l5 5l-5 5" stroke="#4d3410" strokeWidth="3.5" fill="none" /></svg><span>{NOMS[w]}</span>{show && reste[w] > 0 && <em>{reste[w]}</em>}</button>)}</div></div>
    <p className="tip">Les roues n’avancent que dans un sens. {show && 'Les nombres rouges indiquent les crans restants, en partant des unités.'}</p>
    <button className="btn" onClick={() => { setD(digits(de, len)); setN(0); }}>Revenir au départ</button>
    <Check onClick={() => (val === vers ? solve() : miss(`La machine affiche ${val}. Essayons roue par roue, en commençant par les unités.`))} /></>;
}

/* ===== Cabinet ===== */
export function Cabinet({ cfg, hint, miss, info, solve }: MechProps) {
  const c = cfg as { lignes: string[]; items: string[]; mele: string[]; aide: boolean }; const cols = c.items.length / c.lignes.length;
  const [phase, setPhase] = useState<'voir' | 'jouer'>('voir'); const [o, setO] = useState(c.mele); const [sel, setSel] = useState<number | null>(null); const [mark, setMark] = useState<number[]>([]);
  const wrong = (a = o) => a.flatMap((x, i) => (x === c.items[i] ? [] : [i]));
  useHint(hint, (h) => { if (h >= 1) setPhase('jouer'); if (h === 3) setMark(wrong()); if (h === 4) { const w = wrong()[0]; if (w !== undefined) { const n = o.slice(), j = n.indexOf(c.items[w]); [n[w], n[j]] = [n[j], n[w]]; setO(n); } setMark([]); } if (h === 5) { setO(c.items); setMark([]); } });
  const tap = (i: number) => { setMark([]); if (sel === null) return setSel(i); if (sel !== i) { const n = o.slice(); [n[i], n[sel]] = [n[sel], n[i]]; setO(n); } setSel(null); };
  const voir = phase === 'voir'; const list = voir ? c.items : o;
  return <>
    <p className="ask">{voir ? 'Prenez tout votre temps pour observer le cabinet.' : 'Touchez deux objets pour les échanger.'}</p>
    <div className="cabinet">{c.lignes.map((l, r) => <div key={l}><span>{l}</span><div style={{ gridTemplateColumns: `repeat(${cols}, minmax(0,1fr))` }}>{list.slice(r * cols, r * cols + cols).map((id, k) => { const i = r * cols + k; return <button key={i} disabled={voir} className={(sel === i ? 'on ' : '') + (mark.includes(i) ? 'mark' : '')} aria-label={CURIOS[id].nom} onClick={() => tap(i)}><Curio id={id} /></button>; })}</div></div>)}</div>
    {voir ? <button className="btn main" onClick={() => setPhase('jouer')}>J’ai bien regardé</button> : <><button className="btn" onClick={() => { setSel(null); setPhase('voir'); info('Voici l’inventaire dessiné. Vous pouvez y revenir quand vous le souhaitez.'); }}>Revoir l’inventaire</button><Check onClick={() => { const w = wrong(); if (!w.length) return solve(); if (c.aide) setMark(w); miss(w.length === 2 ? 'Deux objets ont encore échangé leurs places.' : `${w.length} objets ne sont pas encore à leur place.`); }}>Refermer les vitrines</Check></>}</>;
}

/* ===== Engrenages ===== */
const RAD = (z: number) => z * 1.18; const gearPath = (z: number) => { const r = RAD(z); let d = ''; for (let i = 0; i < z; i++) { const a = (i * 2 * Math.PI) / z, w = Math.PI / z; const q = (rr: number, t: number) => `${(rr * Math.cos(t)).toFixed(2)} ${(rr * Math.sin(t)).toFixed(2)}`; d += `${i ? 'L' : 'M'}${q(r - 2.2, a - w * 0.62)}L${q(r + 2.4, a - w * 0.3)}L${q(r + 2.4, a + w * 0.3)}L${q(r - 2.2, a + w * 0.62)}`; } return d + 'Z'; };
export function GearsArt({ moteur, ws, run, fig = true }: { moteur: number; ws: Wheel[]; run?: boolean; fig?: boolean }) {
  const t = train(moteur, ws); let x = RAD(moteur) + 8, prevOut = moteur; const axes = [{ x, w: { in: moteur, out: moteur }, v: 1, d: 1 }];
  ws.forEach((w, i) => { x += RAD(prevOut) + RAD(w.in); axes.push({ x, w, ...t.each[i] }); prevOut = w.out; });
  const W = x + RAD(Math.max(...(ws.length ? [ws[ws.length - 1].in] : [moteur]))) + 10; const maxR = Math.max(...axes.map((a) => RAD(Math.max(a.w.in, a.w.out)))); const cy = 96 + maxR; const last = axes[axes.length - 1];
  const spin = (v: number, d: number) => (run && !calm() ? { animation: `${d > 0 ? 'spin' : 'spinr'} ${(3 / v).toFixed(2)}s linear infinite` } : undefined);
  return <svg viewBox={`0 0 ${Math.max(W, 190)} ${cy + maxR + 8}`} role="img" aria-label="Train d’engrenages"><rect width="100%" height="100%" fill="#e3dccb" />
    {axes.map((a, i) => <g key={i} transform={`translate(${a.x} ${cy})`}><g style={spin(a.v, a.d)}><path d={gearPath(a.w.in)} fill={i === 0 ? '#a83a2c' : '#c89a3e'} stroke="#4d3410" strokeWidth="1.2" />{[0, 72, 144, 216, 288].map((r) => <circle key={r} cx={RAD(a.w.in) * 0.58} r={RAD(a.w.in) * 0.16} fill="#e3dccb" stroke="#4d3410" strokeWidth=".8" transform={`rotate(${r})`} />)}{a.w.out !== a.w.in && <path d={gearPath(a.w.out)} fill="#8a6a2a" stroke="#2e1f08" strokeWidth="1.2" />}</g><circle r="3.4" fill="#201a2b" /></g>)}
    {fig && <><path d={`M${last.x} ${cy}V78`} stroke="#4d3410" strokeWidth="4" /><ellipse cx={last.x} cy="78" rx="24" ry="5" fill="#7a4e22" /><g transform={`translate(${last.x} 76)`}><g style={run && !calm() ? { animation: `${last.d > 0 ? 'twirl' : 'twirlr'} ${(3 / last.v).toFixed(2)}s linear infinite` } : undefined}><path d="M-19 0C-14 -20 -6 -26 0 -28C6 -26 14 -20 19 0Z" fill="#3b6fc0" stroke="#1b2f55" strokeWidth="1.4" /><path d="M-13 -4L-3 -26M0 -2V-27" stroke="#cfe0f5" strokeWidth="2" /><path d="M-5 -26L-6 -44H6L5 -26Z" fill="#f1dfae" stroke="#4d3410" /><path d="M-6 -42Q-20 -48 -14 -62M6 -42Q22 -42 25 -54" stroke="#e0b48f" strokeWidth="4" fill="none" strokeLinecap="round" /><circle cy="-51" r="7" fill="#e0b48f" /><path d="M-7 -52C-7 -62 7 -62 7 -52Z" fill="#5b3d24" /></g></g></>}
    <path d={`M${axes[0].x - 13} ${cy - RAD(moteur) - 7}q13 -9 26 0m0 0l-3 -7m3 7l-8 1`} stroke="#a83a2c" strokeWidth="3" fill="none" /></svg>;
}
const wl = (w: Wheel) => (w.in === w.out ? `Roue de ${w.in} dents` : `Roue double ${w.in} et ${w.out}`);
export function Engrenages({ cfg, hint, miss, solve }: MechProps) {
  const c = cfg as GearCfg; const [ws, setWs] = useState<Wheel[]>(c.init); const [run, setRun] = useState(true); const t = train(c.moteur, ws);
  useHint(hint, (h) => { if (h === 4) setWs(c.sol.slice(0, Math.max(1, c.sol.length - 1))); if (h === 5) setWs(c.sol); });
  const frac = (v: number) => (v >= 1 ? `${+v.toFixed(2)} tour${v >= 2 ? 's' : ''}` : `1/${+(1 / v).toFixed(2)} de tour`);
  return <>
    <div className="stage"><GearsArt moteur={c.moteur} ws={ws} run={run} /></div>
    <p className="count">Pour 1 tour de manivelle ({c.moteur} dents) : {ws.length ? frac(t.v) : 'aucun mouvement'}, sens {t.d > 0 ? 'de la manivelle' : 'contraire'}</p>
    {hint >= 3 && <p className="tip">Vitesse = dents de la roue qui entraîne ÷ dents de la roue entraînée. Chaque contact inverse le sens.</p>}
    <Options label="Ajouter une roue" cols={1} value={null} set={(k: number) => ws.length < c.max && setWs([...ws, c.options[k]])} opts={c.options.map((w, i) => ({ v: i, label: `Ajouter : ${wl(w).toLowerCase()}`, sub: w.in !== w.out ? 'reçoit par la grande, transmet par la petite' : undefined, off: ws.length >= c.max }))} />
    <div className="row"><button className="btn" disabled={!ws.length} onClick={() => setWs(ws.slice(0, -1))}>Retirer la dernière</button><button className="btn" aria-pressed={!run} onClick={() => setRun(!run)}>{run ? 'Arrêter' : 'Faire tourner'}</button></div>
    <Check onClick={() => { const m = gearCheck(c, ws); m ? miss(m) : solve(); }}>Remonter l’automate</Check></>;
}

/* ===== Triangulation ===== */
interface CassCfg { A: Pt; B: Pt; cible: Pt; autres: Pt[]; tol: number; pas: number }
const Clocher = ({ x, h = 60 }: { x: number; h?: number }) => <g transform={`translate(${x} 118) scale(${h / 60})`}><path d="M-9 0V-34H9V0Z" fill="#b9b3c2" stroke="#33294a" strokeWidth="2" /><path d="M-12 -34L0 -62L12 -34Z" fill="#5d5577" stroke="#33294a" strokeWidth="2" /><path d="M0 -62V-72M-4 -68H4" stroke="#33294a" strokeWidth="2.4" /><path d="M9 0V-20H34V0Z" fill="#d6cfd9" stroke="#33294a" strokeWidth="2" /></g>;
export function Cassini({ cfg, hint, miss, info, solve }: MechProps) {
  const c = cfg as CassCfg; const [st, setSt] = useState<'A' | 'B' | 'carte'>('A'); const [ang, setAng] = useState(0); const [note, setNote] = useState<{ A?: number; B?: number }>({}); const [pick, setPick] = useState<number | null>(null);
  const pts = useMemo(() => [c.cible, ...c.autres].map((p, i) => ({ p, i })).sort((a, b) => a.p.x - b.p.x || a.p.y - b.p.y), []); const S = st === 'B' ? c.B : c.A; const vrai = Math.round(bearing(S, c.cible));
  useHint(hint, (h) => { const a = Math.round(bearing(c.A, c.cible)), b = Math.round(bearing(c.B, c.cible)); if (h === 3 && st !== 'carte') setAng((vrai + 350) % 360); if (h === 4) { if (st === 'A') { setNote({ A: a }); setSt('B'); setAng(b); } else { setNote({ A: a, B: b }); setSt('carte'); } } if (h === 5) { setNote({ A: a, B: b }); setSt('carte'); setPick(0); } });
  const ok = angDiff(ang, vrai) <= c.tol;
  const viser = () => { if (!ok) return miss('Le clocher n’est pas encore au centre de la lunette.'); if (st === 'A') { setNote({ A: ang }); setSt('B'); setAng(0); info('Direction notée. Montons maintenant sur la seconde colline.'); } else { setNote({ ...note, B: ang }); setSt('carte'); info('Les deux directions sont tracées sur la carte.'); } };
  const ray = (p: Pt, a: number) => `M${p.x} ${p.y}L${p.x + Math.sin((a * Math.PI) / 180) * 420} ${p.y - Math.cos((a * Math.PI) / 180) * 420}`;
  return <>
    {st !== 'carte' && <><p className="ask">Colline {st === 'A' ? '1' : '2'} : amenez le clocher au centre de la lunette.</p>
      <div className="stage"><svg viewBox="0 0 360 180" role="img" aria-label="Vue dans la lunette"><defs><clipPath id="lun"><circle cx="180" cy="90" r="86" /></clipPath></defs><rect width="360" height="180" fill="#201a2b" /><g clipPath="url(#lun)"><rect width="360" height="180" fill="#bcdcea" />{[-1, 0, 1].map((w) => <g key={w} transform={`translate(${180 + (w * 360 - ang) * 4} 0)`}><path d={'M0 118' + Array.from({ length: 24 }, (_, i) => `Q${i * 60 + 30} ${92 + ((i * 7) % 5) * 9} ${(i + 1) * 60} 118`).join('') + 'V180H0Z'} fill="#8fb08a" />{Array.from({ length: 12 }, (_, i) => <path key={i} d={`M${i * 120 + 34} 122v-22m-9 10q9 -30 18 0Z`} fill="#4d7a55" stroke="#4d7a55" strokeWidth="4" />)}{[30, 150, 300].map((a) => <g key={a} transform={`translate(${a * 4} 118)`}><path d="M-12 0L-8 -34H8L12 0Z" fill="#e3d6bd" stroke="#33294a" strokeWidth="2" /><path d="M-24 -52L24 -16M24 -52L-24 -16" stroke="#33294a" strokeWidth="4" /></g>)}<Clocher x={vrai * 4} /></g>)}<path d="M0 150H360V180H0Z" fill="#6f9468" /></g><circle cx="180" cy="90" r="86" fill="none" stroke="#c89a3e" strokeWidth="6" /><path d="M180 10V170M100 90H260" stroke={ok ? '#a8201a' : '#201a2b'} strokeWidth="1.8" /></svg></div>
      <div className="stepper"><span className="lab">Direction : {ang}°</span></div><div className="row4">{[-30, -c.pas, c.pas, 30].map((d) => <button key={d} className="btn" aria-label={`Tourner de ${d} degrés`} onClick={() => setAng((ang + d + 360) % 360)}>{d > 0 ? '+' : '−'}{Math.abs(d)}°</button>)}</div><Check onClick={viser}>Noter cette direction</Check></>}
    {st === 'carte' && <><p className="ask">Quel point de la carte est le clocher ?</p><div className="stage"><svg viewBox="0 0 340 300" role="group" aria-label="Carte"><rect width="340" height="300" fill="#f1ead8" /><path d="M-10 210C70 170 120 250 200 206S300 190 350 150" stroke="#8db9cc" strokeWidth="12" fill="none" />{[[60, 60], [250, 60], [290, 250], [90, 260], [180, 130]].map(([x, y]) => <path key={x} d={`M${x} ${y}q8 -14 16 0m-26 9q8 -14 16 0m6 2q8 -14 16 0`} stroke="#8a9a6a" strokeWidth="2.6" fill="none" />)}
      {note.A !== undefined && <path d={ray(c.A, note.A)} stroke="#a8201a" strokeWidth="3" strokeDasharray="9 5" />}{note.B !== undefined && <path d={ray(c.B, note.B)} stroke="#1f4fa8" strokeWidth="3" strokeDasharray="9 5" />}
      {(['A', 'B'] as const).map((k) => <g key={k} transform={`translate(${c[k].x} ${c[k].y})`}><path d="M-15 12L0 -15L15 12Z" fill={k === 'A' ? '#a8201a' : '#1f4fa8'} /><text y="9" textAnchor="middle" fontSize="16" fontWeight="700" fill="#fff">{k === 'A' ? 1 : 2}</text></g>)}
      {pts.map(({ p, i }, n) => <g key={i} transform={`translate(${p.x} ${p.y})`}><circle r="15" fill={pick === i ? '#201a2b' : '#fff'} stroke="#201a2b" strokeWidth="2.5" /><text y="6" textAnchor="middle" fontSize="17" fontWeight="700" fill={pick === i ? '#fff' : '#201a2b'}>{'abcdef'[n]}</text></g>)}</svg></div>
      <Options label="Point" cols={Math.min(5, pts.length)} value={pick} set={setPick} opts={pts.map(({ i }, n) => ({ v: i, label: 'abcdef'[n] }))} />
      <Check onClick={() => (pick === 0 ? solve() : miss(pick === null ? 'Choisissez un point de la carte.' : 'Ce point n’est que sur une ligne, ou sur aucune. Le clocher se trouve là où elles se croisent.'))}>Inscrire le clocher</Check></>}</>;
}

/* ===== Points colorés ===== */
export const PURES: Record<string, [string, string]> = { jaune: ['Jaune', '#f4d01f'], bleu: ['Bleu', '#2050c8'], rouge: ['Rouge', '#d8232a'], vert: ['Vert', '#1f9a4c'], blanc: ['Blanc', '#f6f4ee'], violet: ['Violet', '#7a2fa0'] };
export function Points({ cfg, hint, free, init, miss, info, solve, keep }: MechProps) {
  const c = cfg as { cible: [string, string, number]; choix: string[]; tol: number; dose: boolean }; const [a, setA] = useState<string>(init?.a ?? c.choix[0]); const [b, setB] = useState<string>(init?.b ?? c.choix[1]); const [k, setK] = useState<number>(init?.k ?? 2); const [loin, setLoin] = useState(false);
  const mix = optical(PURES[a][1], PURES[b][1], k), but = optical(PURES[c.cible[0]][1], PURES[c.cible[1]][1], c.cible[2]);
  useHint(hint, (h) => { if (h === 4) { setA(c.cible[0]); } if (h === 5) { setA(c.cible[0]); setB(c.cible[1]); setK(c.cible[2]); setLoin(true); } });
  const check = () => { setLoin(true); const d = colorDist(mix, but); if (d <= c.tol) { info('De loin, les deux couleurs se confondent.'); return solve(); } miss([a, b].filter((x) => x === c.cible[0] || x === c.cible[1]).length === 2 ? 'Les deux couleurs sont les bonnes. Changeons leur proportion.' : 'Observez les deux carrés de loin : quelle couleur manque à votre mélange ?'); };
  const opts = (free ? Object.keys(PURES) : c.choix).map((x) => ({ v: x, label: PURES[x][0], swatch: <i style={{ background: PURES[x][1] }} /> }));
  return <>
    <div className="duo">{!free && <figure><div className="toile" style={{ background: but }} /><figcaption>À obtenir</figcaption></figure>}<figure><Dots a={PURES[a][1]} b={PURES[b][1]} k={k} loin={loin} mix={mix} /><figcaption>Vos points</figcaption></figure></div>
    <button className="btn" onClick={() => setLoin(!loin)}>{loin ? 'S’approcher de la toile' : 'Reculer de trois pas'}</button>
    <p className="ask">Première couleur</p><Options label="Première couleur" cols={2} value={a} set={(v) => { setA(v); setLoin(false); }} opts={opts} /><p className="ask">Seconde couleur</p><Options label="Seconde couleur" cols={2} value={b} set={(v) => { setB(v); setLoin(false); }} opts={opts} />
    {(c.dose || free) && <Options label="Proportion" cols={3} value={k} set={setK} opts={[{ v: 1, label: '1 pour 3' }, { v: 2, label: 'Moitié' }, { v: 3, label: '3 pour 1' }]} />}
    {free ? <button className="btn main" onClick={() => keep({ a, b, k })}>Garder cette création</button> : <Check onClick={check}>Comparer de loin</Check>}</>;
}
export const Dots = ({ a, b, k, loin, mix }: { a: string; b: string; k: number; loin?: boolean; mix?: string }) => <svg className="toile" viewBox="0 0 120 120" aria-hidden="true"><rect width="120" height="120" fill={a} />{Array.from({ length: 144 }, (_, i) => { const r = Math.floor(i / 12), q = i % 12, isA = (q + r * 2) % 4 < k; return <circle key={i} cx={q * 10 + 5} cy={r * 10 + 5} r="6" fill={isA ? a : b} />; })}{mix && <rect width="120" height="120" fill={mix} opacity={loin ? 1 : 0} style={{ transition: 'opacity .8s' }} />}</svg>;

/* ===== Jacquard ===== */
interface JacCfg { motif: string[]; miroir: boolean; rangs: number; inverse?: boolean; faites?: number }
export const Tissu = ({ rows, bad }: { rows: boolean[][]; bad?: number[] }) => { const n = rows[0].length, R = rows.length; return <svg viewBox={`0 0 ${n * 20} ${R * 14}`} aria-hidden="true" preserveAspectRatio="none"><rect width="100%" height="100%" fill="#5a1430" />{rows.map((r, y) => r.map((v, x) => (v ? <rect key={`${y}-${x}`} x={x * 20 + 1.4} y={y * 14 + 0.8} width="17.2" height="12.4" rx="4" fill="#f0c34a" /> : <path key={`${y}-${x}`} d={`M${x * 20 + 2} ${y * 14 + 7}h16`} stroke="#8a2a4c" strokeWidth="9" strokeLinecap="round" />)))}{bad?.map((y) => <rect key={y} y={y * 14 + 1} x="1" width={n * 20 - 2} height="12" fill="none" stroke="#fff" strokeWidth="2.4" />)}</svg>; };
export const jacRows = (cards: boolean[][], c: { rangs: number; miroir: boolean }) => Array.from({ length: c.rangs }, (_, r) => cards[cardRow(r, cards.length, c.miroir)]);
export function Jacquard({ cfg, hint, free, init, miss, solve, keep }: MechProps) {
  const c = cfg as JacCfg; const cible = c.motif.map((r) => [...r].map((x) => x === 'x')); const n = cible.length, w = cible[0].length;
  const [cards, setCards] = useState<boolean[][]>(init?.cards ?? cible.map((r, i) => (!free && i < (c.faites ?? 0) ? r : r.map(() => false)))); const [k, setK] = useState(free ? 0 : c.faites ?? 0); const [bad, setBad] = useState<number[]>([]);
  const wrong = (cs = cards) => cs.flatMap((r, i) => (r.every((v, j) => v === cible[i][j]) ? [] : [i]));
  const tog = (j: number) => { setBad([]); setCards(cards.map((r, i) => (i === k ? r.map((v, q) => (q === j ? !v : v)) : r))); };
  useHint(hint, (h) => { const x = wrong(); if (h === 3) { if (x[0] !== undefined) setK(x[0]); setBad(x); } if (h === 4) { const m = x.slice(0, Math.ceil(x.length / 2)); setCards(cards.map((r, i) => (m.includes(i) ? cible[i] : r))); setBad([]); } if (h === 5) { setCards(cible); setBad([]); } });
  const check = () => { const x = wrong(); if (!x.length) return solve(); setBad(x); setK(x[0]); miss(`${x.length === 1 ? 'Une carte donne' : `${x.length} cartes donnent`} un fil différent du modèle. Commençons par la carte ${x[0] + 1}.`); };
  const badRows = jacRows(cards, c).flatMap((_, r) => (bad.includes(cardRow(r, n, c.miroir)) ? [r] : []));
  return <>
    <div className="duo">{!free && <figure><div className="toile"><Tissu rows={jacRows(cible, c)} /></div><figcaption>Modèle</figcaption></figure>}<figure><div className="toile"><Tissu rows={jacRows(cards, c)} bad={badRows} /></div><figcaption>Votre soie</figcaption></figure></div>
    <p className="ask">Carte {k + 1} sur {n}</p>
    <div className="carte" style={{ gridTemplateColumns: `repeat(${w}, minmax(0,1fr))` }}>{cards[k].map((v, j) => <button key={j} aria-pressed={v} aria-label={`Trou ${j + 1} : ${v ? 'percé' : 'plein'}`} onClick={() => tog(j)}><i /></button>)}</div>
    <p className="tip">Un trou laisse se lever le fil doré. {c.miroir ? 'Les cartes repassent ensuite à l’envers : le motif se reflète.' : 'Les cartes tournent en boucle.'}</p>
    <div className="pills">{cards.map((_, i) => <button key={i} className="btn sq" aria-pressed={i === k} aria-label={`Carte ${i + 1}`} onClick={() => setK(i)}>{i + 1}</button>)}</div>
    {free ? <button className="btn main" onClick={() => keep({ cards, rangs: c.rangs, miroir: c.miroir })}>Garder cette création</button> : <Check onClick={check}>Tisser</Check>}</>;
}

/* ===== Robot ===== */
const CMD: Record<Cmd, [string, string]> = { A: ['Avancer', '↑'], G: ['Pivoter à gauche', '↺'], D: ['Pivoter à droite', '↻'], L: ['Allumer', '✦'] };
export function SalleArt({ map, p }: { map: string[]; p: { r: number; c: number; d: number; lit: string[] } }) {
  const R = map.length, C = map[0].length; return <svg viewBox={`0 0 ${C * 60} ${R * 60}`} role="img" aria-label="Plan du musée"><rect width="100%" height="100%" fill="#171b33" />{map.flatMap((row, y) => [...row].map((ch, x) => { const lit = p.lit.includes(`${y},${x}`); return <g key={`${y}-${x}`} transform={`translate(${x * 60} ${y * 60})`}><rect x="2" y="2" width="56" height="56" rx="4" fill={ch === '#' ? '#3a4272' : lit ? '#ffe39a' : '#6f7bb0'} />{ch === '#' && <path d="M12 46V22l18 -10 18 10V46Z" fill="#59649c" />}{ch === 'o' && <><path d="M18 40L24 18H36L42 40Z" fill={lit ? '#fff7d8' : '#2a305a'} stroke="#171b33" strokeWidth="2" /><path d="M30 40V50M21 50H39" stroke="#171b33" strokeWidth="4" /></>}</g>; }))}
    <g style={{ transform: `translate(${p.c * 60 + 30}px, ${p.r * 60 + 30}px) rotate(${p.d * 90}deg)`, transition: calm() ? 'none' : 'transform .3s' }}><rect x="-15" y="-12" width="30" height="28" rx="9" fill="#e0452b" stroke="#171b33" strokeWidth="2.5" /><path d="M-9 -12L0 -25L9 -12Z" fill="#fff" stroke="#171b33" strokeWidth="2" /><circle cx="-6" cy="-1" r="3.6" fill="#fff" /><circle cx="6" cy="-1" r="3.6" fill="#fff" /></g></svg>;
}
export function Robot({ cfg, hint, miss, info, solve }: MechProps) {
  const c = cfg as RobotCfg; const [prog, setProg] = useState<Cmd[]>([]); const [rep, setRep] = useState(1); const [i, setI] = useState(0); const [run, setRun] = useState<ReturnType<typeof robotRun> | null>(null); const [ok, setOk] = useState(false); const t = useRef<any>(0);
  useEffect(() => () => clearTimeout(t.current), []);
  const reset = () => { clearTimeout(t.current); setRun(null); setI(0); setOk(false); };
  useHint(hint, (h) => { if (h < 4) return; reset(); if (h === 4) setProg(c.sol.slice(0, Math.ceil(c.sol.length / 2))); if (h === 5) setProg(c.sol); setRep(c.solRep); });
  const go = () => { reset(); const r = robotRun(c, prog, rep); setRun(r); const end = () => { if (r.done) { setOk(true); info('Toutes les lampes sont allumées.'); } else { const b = r.steps.some((s) => s.bump); miss(`${r.left === 1 ? 'Une lampe reste éteinte' : `${r.left} lampes restent éteintes`}.${b ? ' Le robot a aussi rencontré un mur.' : ''} Suivons son trajet pas à pas.`); } }; if (calm()) { setI(r.steps.length - 1); return end(); } let k = 0; const step = () => { if (k < r.steps.length - 1) { setI(++k); t.current = setTimeout(step, 380); } else end(); }; t.current = setTimeout(step, 300); };
  const p = run ? run.steps[i] : { ...c.start, lit: [] as string[], i: -1 };
  return <>
    <div className="stage dark"><SalleArt map={c.map} p={p} /></div>
    <div className="prog" aria-label="Programme">{prog.length ? prog.map((m, k) => <span key={k} className={run && p.i === k ? 'on' : ''} aria-label={CMD[m][0]}>{CMD[m][1]}</span>) : <em>Votre programme s’écrira ici.</em>}</div>
    <Options label="Instructions" cols={2} value={null} set={(m: Cmd) => { if (prog.length < c.max) { reset(); setProg([...prog, m]); } }} opts={(Object.keys(CMD) as Cmd[]).map((m) => ({ v: m, label: CMD[m][0], swatch: <b className="cmd">{CMD[m][1]}</b>, off: prog.length >= c.max }))} />
    <p className="tip">{prog.length} instruction{prog.length > 1 ? 's' : ''} sur {c.max} possibles.</p>
    {c.boucle && <Options label="Répéter tout le programme" cols={4} value={rep} set={(v) => { reset(); setRep(v); }} opts={[1, 2, 3, 4].map((v) => ({ v, label: `× ${v}` }))} />}
    <div className="row"><button className="btn" disabled={!prog.length} onClick={() => { reset(); setProg(prog.slice(0, -1)); }}>Effacer la dernière</button><button className="btn" disabled={!prog.length} onClick={() => { reset(); setProg([]); }}>Tout effacer</button></div>
    {ok ? <button className="btn main check" onClick={solve}>Ouvrir le musée de nuit</button> : <button className="btn main check" disabled={!prog.length} onClick={go}>Lancer le robot</button>}</>;
}
