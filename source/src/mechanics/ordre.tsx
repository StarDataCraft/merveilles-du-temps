import { useEffect, useState, type ReactNode } from 'react';
import type { MechProps } from '../core/types';
import { River, type Tones } from '../art/landscape';
import { orderCheck, type OrderCfg } from './logic';
import { Check, Options, calm, useHint } from './kit';

/* ---- Broderie : récit original d'un chantier naval, façon laine sur lin ---- */
const L = '#efe5cc', K = ['#8a2f25', '#2f5a52', '#c08a2c', '#3f5f85'];
const wool = (d: string, c: string, w = 3) => <path d={d} stroke={c} strokeWidth={w} fill="none" strokeLinecap="round" strokeLinejoin="round" strokeDasharray="7 1.4" />;
const Man = ({ x, y, c, arm }: { x: number; y: number; c: string; arm?: string }) => <g transform={`translate(${x} ${y})`}><path d="M-8 0L-5 -20H5L8 0Z" fill={c} stroke="#3a2a20" strokeWidth="1.6" /><circle cy="-27" r="6" fill={L} stroke="#3a2a20" strokeWidth="1.8" /><path d={`M-4 0V13M4 0V13${arm ?? 'M5 -17L18 -22'}`} stroke="#3a2a20" strokeWidth="2.6" fill="none" strokeLinecap="round" /></g>;
const Boat = ({ x, y, k = 1, voile }: { x: number; y: number; k?: number; voile?: boolean }) => <g transform={`translate(${x} ${y}) scale(${k})`}><path d="M-46 -8C-50 -20 -52 -26 -46 -32C-40 -8 -24 4 0 4S40 -8 46 -32C52 -26 50 -20 46 -8C36 14 -36 14 -46 -8Z" fill={K[2]} stroke="#3a2a20" strokeWidth="2.2" />{wool('M-42 -6C-20 6 20 6 42 -6', K[0])}{voile && <><path d="M0 2V-66" stroke="#3a2a20" strokeWidth="3" /><path d="M-26 -62H26L20 -18C6 -26 -6 -26 -20 -18Z" fill={K[0]} stroke="#3a2a20" strokeWidth="2" /><path d="M-9 -62L-7 -22M9 -62L7 -22" stroke={L} strokeWidth="3" /></>}</g>;
/** Hauteur de la ligne de sol au bord gauche et droit : elle se prolonge d'un panneau à l'autre. */
const GY = [108, 116, 104, 114, 106, 118, 110, 114];
const BRO: { id: string; cap: string; art: ReactNode }[] = [
  { id: 'abattre', cap: 'On choisit et l’on abat les arbres.', art: <><path d="M80 108V60M80 76L64 58M80 70L96 50" stroke="#5b3d24" strokeWidth="7" strokeLinecap="round" />{wool('M58 56C52 36 74 24 82 32C96 20 116 36 106 52C100 64 66 68 58 56Z', K[1], 5)}{wool('M68 50C76 42 90 42 98 50', K[1], 4)}<Man x={34} y={96} c={K[0]} arm="M5 -17L22 -14M22 -24V-6" /></> },
  { id: 'fendre', cap: 'Les troncs deviennent des planches.', art: <><path d="M16 88H112" stroke="#a8743f" strokeWidth="12" strokeLinecap="round" /><path d="M20 72H108" stroke={K[2]} strokeWidth="6" strokeLinecap="round" /><Man x={40} y={80} c={K[3]} arm="M5 -17L20 -10L24 6" /><Man x={90} y={80} c={K[1]} arm="M-5 -17L-20 -10L-24 6" /></> },
  { id: 'batir', cap: 'Les charpentiers assemblent la coque.', art: <><Boat x={64} y={90} /><path d="M40 98V112M88 98V112" stroke="#3a2a20" strokeWidth="4" /><Man x={62} y={74} c={K[0]} arm="M5 -17L16 -6M12 -10L20 -2" /></> },
  { id: 'tirer', cap: 'On tire le navire jusqu’à la grève.', art: <><Boat x={78} y={88} k={0.86} />{wool('M42 74L6 82', '#3a2a20')}<Man x={18} y={96} c={K[1]} arm="M5 -17L20 -14" /><path d="M56 104h10m14 0h10" stroke="#a8743f" strokeWidth="9" strokeLinecap="round" /></> },
  { id: 'charger', cap: 'On embarque les vivres et les tonneaux.', art: <><Boat x={86} y={92} k={0.8} />{wool('M56 112C76 106 96 116 128 108', K[3], 4)}<Man x={26} y={94} c={K[2]} arm="M5 -17L14 -30M-5 -17L-2 -34" /><ellipse cx="27" cy="54" rx="13" ry="8" fill="#a8743f" stroke="#3a2a20" strokeWidth="2" /><path d="M40 88L58 84" stroke="#a8743f" strokeWidth="5" /></> },
  { id: 'traverser', cap: 'La voile se gonfle : c’est la traversée.', art: <><Boat x={64} y={94} k={0.92} voile />{wool('M2 108C18 100 26 116 44 108S78 116 96 106 118 112 126 108', K[3], 4)}{wool('M2 116C22 108 40 122 60 114S100 122 126 114', K[3], 3)}</> },
  { id: 'arriver', cap: 'Une ville apparaît sur l’autre rive.', art: <><Boat x={34} y={98} k={0.6} /><path d="M74 108V64H88V54L96 42 104 54V64H122V108Z" fill="#d9c08c" stroke="#3a2a20" strokeWidth="2.2" /><path d="M90 108V90a7 7 0 0 1 14 0V108Z" fill={K[0]} />{wool('M74 64H122', K[1])}</> },
];
const Broderie = ({ id }: { id: string }) => {
  const i = BRO.findIndex((b) => b.id === id), y0 = GY[i], y1 = GY[i + 1]; const v = i % 2 ? 1 : -1;
  return <svg viewBox="0 0 128 160" aria-hidden="true"><rect width="128" height="160" fill={L} />{Array.from({ length: 26 }, (_, k) => <path key={k} d={`M0 ${k * 6.2}H128`} stroke="#d9cba6" strokeWidth=".8" />)}
    {wool('M0 20H128', K[0])}{wool('M0 142H128', K[0])}{wool(`M0 10Q32 ${10 + 9 * v} 64 10T128 10`, K[1])}{wool(`M0 151Q32 ${151 - 7 * v} 64 151T128 151`, K[2])}
    <path d={`M0 ${y0}C44 ${y0} 84 ${y1} 128 ${y1}V139H0Z`} fill="#cdbb86" opacity=".6" />{BRO[i].art}{wool(`M0 ${y0}C44 ${y0} 84 ${y1} 128 ${y1}`, K[1], 4)}</svg>;
};
/* ---- Heures ---- */
const HEURES: Record<string, [number, string]> = { aube: [6, 'Brume rose, soleil très bas à gauche.'], matin: [9, 'Lumière claire, longues ombres vers la droite.'], midi: [12, 'Soleil haut, ombres courtes.'], apres: [16, 'Lumière dorée, ombres vers la gauche.'], soir: [19, 'Ciel orangé, ombres très longues.'], nuit: [21, 'La lune se lève, les couleurs s’éteignent.'] };
/* ---- Cinéma ---- */
const P = { ciel: '#cfd3cd', sol: '#8e918c', noir: '#23262b', gris: '#5d6166', clair: '#eef0ea' };
const Bon = ({ x, y, k = 1, chap }: { x: number; y: number; k?: number; chap?: boolean }) => <g transform={`translate(${x} ${y}) scale(${k})`}><path d="M-9 0L-7 -24H7L9 0Z" fill={P.noir} /><circle cy="-32" r="8" fill={P.clair} stroke={P.noir} strokeWidth="2" />{chap && <path d="M-12 -37H12M-7 -38C-8 -48 8 -48 7 -38Z" fill={P.noir} stroke={P.noir} strokeWidth="2.5" />}<path d="M-4 0V14M4 0V14" stroke={P.noir} strokeWidth="4" /></g>;
const Bal = ({ x, y, r }: { x: number; y: number; r: number }) => <><circle cx={x} cy={y} r={r} fill="#c8452f" /><path d={`M${x - r * 0.4} ${y - r * 0.5}q${r * 0.2} -${r * 0.3} ${r * 0.5} -${r * 0.2}`} stroke="#fff" strokeWidth={r / 7} fill="none" /></>;
const CINE: Record<string, { cap: string; plan: string; art: ReactNode }> = {
  place: { plan: 'Plan d’ensemble', cap: 'La place, le kiosque, un enfant et son ballon.', art: <><path d="M20 96V56L64 34 108 56V96" fill={P.clair} stroke={P.noir} strokeWidth="2.5" /><path d="M34 96V60M94 96V60M50 96V60M78 96V60" stroke={P.gris} strokeWidth="3" /><path d="M14 58L64 28 114 58Z" fill={P.gris} /><Bon x={134} y={100} k={0.55} /><path d="M139 88L146 62" stroke={P.noir} /><Bal x={147} y={56} r={7} /></> },
  main: { plan: 'Gros plan', cap: 'La main s’ouvre, la ficelle glisse.', art: <><path d="M10 118C30 90 50 84 74 86L104 80C112 80 110 90 102 91L84 94 112 96C120 98 116 107 108 106L80 104C70 116 50 122 30 124Z" fill={P.clair} stroke={P.noir} strokeWidth="3.5" strokeLinejoin="round" /><path d="M112 72C108 48 122 34 112 6" stroke="#c8452f" strokeWidth="3" fill="none" /></> },
  envol: { plan: 'Contre-plongée', cap: 'Le ballon s’élève au-dessus des toits.', art: <><path d="M0 120V84L22 66 44 84V96L70 74 98 96V120ZM112 120V80L136 58 160 80V120Z" fill={P.gris} /><path d="M96 58C92 74 102 82 96 96" stroke={P.noir} fill="none" /><Bal x={96} y={36} r={18} /></> },
  passant: { plan: 'Plan moyen', cap: 'Un passant lève sa canne et accroche la ficelle.', art: <><Bon x={64} y={98} k={1.15} chap /><path d="M72 78L104 44C108 36 118 40 114 48" stroke={P.noir} strokeWidth="4" fill="none" /><path d="M114 46C118 34 112 28 118 20" stroke={P.noir} fill="none" /><Bal x={119} y={12} r={10} /></> },
  retour: { plan: 'Plan rapproché', cap: 'Le ballon revient à l’enfant, qui sourit.', art: <><circle cx="70" cy="66" r="32" fill={P.clair} stroke={P.noir} strokeWidth="3.5" /><path d="M38 58C40 26 100 26 102 58C88 44 54 44 38 58Z" fill={P.noir} /><circle cx="60" cy="66" r="3" fill={P.noir} /><circle cx="82" cy="66" r="3" fill={P.noir} /><path d="M58 78Q71 90 84 78" stroke={P.noir} strokeWidth="3.5" fill="none" strokeLinecap="round" /><path d="M36 122C40 100 100 100 106 122Z" fill={P.gris} /><path d="M112 118L128 58" stroke={P.noir} strokeWidth="2" /><Bal x={130} y={40} r={19} /></> },
  loin: { plan: 'Plan d’ensemble', cap: 'Ils traversent la place ensemble, au loin.', art: <><path d="M0 74H160" stroke={P.gris} strokeWidth="2" /><path d="M10 74V50H40V74M120 74V44H152V74" fill={P.gris} /><Bon x={74} y={92} k={0.5} chap /><Bon x={90} y={94} k={0.38} /><path d="M92 84L98 66" stroke={P.noir} /><Bal x={99} y={61} r={6} /></> },
};
const Cine = ({ id }: { id: string }) => <svg viewBox="0 0 160 120" aria-hidden="true"><rect width="160" height="120" fill={P.ciel} /><path d="M0 100H160V120H0Z" fill={P.sol} />{CINE[id].art}<rect width="160" height="120" fill="none" stroke={P.noir} strokeWidth="6" /></svg>;

const KIND: Record<string, { r: number; art: (id: string) => ReactNode; cap: (id: string) => ReactNode; nom: (id: string) => string; bouton: string }> = {
  broderie: { r: 0.8, art: (id) => <Broderie id={id} />, cap: (id) => BRO.find((b) => b.id === id)!.cap, nom: (id) => BRO.find((b) => b.id === id)!.cap, bouton: 'Relire la broderie' },
  heures: { r: 1.2, art: (id) => <River h={HEURES[id][0]} id={'h' + id} />, cap: (id) => HEURES[id][1], nom: (id) => HEURES[id][1], bouton: 'Vérifier la journée' },
  cinema: { r: 1.33, art: (id) => <Cine id={id} />, cap: (id) => <><b>{CINE[id].plan}.</b> {CINE[id].cap}</>, nom: (id) => CINE[id].cap, bouton: 'Projeter mon film' },
};
export function Film({ order, rythme, onEnd }: { order: string[]; rythme: number; onEnd?: () => void }) {
  const [i, setI] = useState(0);
  useEffect(() => { if (calm()) return; const t = setTimeout(() => { if (i < order.length - 1) setI(i + 1); else onEnd?.(); }, rythme * 1000); return () => clearTimeout(t); }, [i]);
  return <div className="film"><div className="screen" key={i}><Cine id={order[i]} /></div><p>{CINE[order[i]].plan} · {i + 1} sur {order.length}</p>{(calm() || i === order.length - 1) && <button className="btn" onClick={() => setI((i + 1) % order.length)}>{i === order.length - 1 ? 'Revoir le film' : 'Plan suivant'}</button>}</div>;
}
export function Ordre({ level, cfg, hint, free, init, miss, solve, keep }: MechProps) {
  const c = cfg as OrderCfg & { genre: string }; const k = KIND[c.genre];
  const [o, setO] = useState<string[]>(init?.order ?? c.start); const [sel, setSel] = useState(o[0]); const [mark, setMark] = useState(-1); const [film, setFilm] = useState(0); const [ry, setRy] = useState(2.5);
  const i = o.indexOf(sel);
  const move = (d: number) => { const j = i + d; if (j < 0 || j >= o.length) return; const n = o.slice(); [n[i], n[j]] = [n[j], n[i]]; setO(n); setMark(-1); setFilm(0); };
  useHint(hint, (h) => { if (h === 3) { const e = o.findIndex((x, q) => x !== c.items[q]); if (e >= 0) { setMark(e); setSel(c.items[e]); } } if (h === 4) { const m = Math.ceil(c.items.length / 2), head = c.items.slice(0, m); setO([...head, ...o.filter((x) => !head.includes(x))]); setMark(-1); } if (h === 5) { setO(c.items); setMark(-1); } });
  if (free && c.genre === 'heures') return <Peindre init={init} keep={keep} />;
  const check = () => { const m = orderCheck(c, o); if (!m) { if (c.genre === 'cinema') { setFilm((f) => f + 1); return; } return solve(); } if (m.startsWith('ordre:')) { setMark(+m.slice(6)); miss(c.genre === 'heures' ? 'Le début s’enchaîne bien. À partir de l’image entourée, comparez la direction des ombres.' : 'Le début se suit bien. À l’endroit entouré, la ligne de sol ne se prolonge pas encore.'); } else miss(m); };
  return (
    <>
      {film ? <Film key={film} order={o} rythme={ry} /> : <div className="stage big" style={{ aspectRatio: String(k.r) }}>{k.art(sel)}</div>}
      <p className="cap">{k.cap(sel)}</p>
      <div className={'strip ' + c.genre} role="listbox" aria-label="Ordre des images">{o.map((id, q) => <button key={id} role="option" aria-selected={sel === id} aria-label={`Image ${q + 1} : ${k.nom(id)}`} className={(sel === id ? 'on ' : '') + (mark === q ? 'mark' : '')} onClick={() => { setSel(id); setFilm(0); }}>{k.art(id)}<em>{q + 1}</em></button>)}</div>
      <div className="row"><button className="btn" disabled={i === 0} onClick={() => move(-1)}>← Plus tôt</button><button className="btn" disabled={i === o.length - 1} onClick={() => move(1)}>Plus tard →</button></div>
      {c.genre === 'cinema' && <Options label="Rythme" cols={3} value={ry} set={setRy} opts={[{ v: 4, label: 'Lent' }, { v: 2.5, label: 'Posé' }, { v: 1.2, label: 'Vif' }]} />}
      {free ? <><button className="btn" onClick={() => setFilm((f) => f + 1)}>Projeter</button><button className="btn main" onClick={() => keep({ order: o, rythme: ry })}>Garder cette création</button></> : film ? <button className="btn main check" onClick={solve}>Conserver ce montage</button> : <Check onClick={check}>{k.bouton}</Check>}
    </>
  );
}
/* ---- Peinture libre du paysage ---- */
const TONS = ['#f2b8a0', '#f6e7b4', '#f58f4e', '#a779b5', '#6db3e6', '#232a5c', '#3f8a4c', '#dcc062'];
const PART: [keyof Tones, string][] = [['ciel2', 'Haut du ciel'], ['ciel', 'Horizon'], ['eau', 'Rivière'], ['arbre', 'Arbres'], ['sol', 'Rives'], ['ombre', 'Ombres']];
export const NOMS_TONS: Record<string, string> = { '#f2b8a0': 'Rose', '#f6e7b4': 'Crème', '#f58f4e': 'Orange', '#a779b5': 'Mauve', '#6db3e6': 'Bleu ciel', '#232a5c': 'Bleu nuit', '#3f8a4c': 'Vert', '#dcc062': 'Doré' };
function Peindre({ init, keep }: { init: any; keep: (p: any) => void }) {
  const [t, setT] = useState<Partial<Tones>>(init?.t ?? {}); const [h, setH] = useState<number>(init?.h ?? 16); const [tab, setTab] = useState<keyof Tones>('ciel2');
  return <><div className="stage big" style={{ aspectRatio: '1.5' }}><River h={h} t={t} touches id="peindre" /></div>
    <div className="slide"><label htmlFor="heure">Position du soleil : {h} heures</label><input id="heure" type="range" min="6" max="21" value={h} onChange={(e) => setH(+e.target.value)} /></div>
    <div className="pills" role="tablist">{PART.map(([k, n]) => <button key={k} role="tab" aria-selected={tab === k} className="btn pill" onClick={() => setTab(k)}>{n}</button>)}</div>
    <Options label="Couleur" cols={2} value={(t[tab] as string) ?? null} set={(v) => setT({ ...t, [tab]: v })} opts={TONS.map((v) => ({ v, label: NOMS_TONS[v], swatch: <i style={{ background: v }} /> }))} />
    <button className="btn main" onClick={() => keep({ t, h })}>Garder cette création</button></>;
}
export const Strip = ({ genre, ids }: { genre: string; ids: string[] }) => <div className={'strip mini ' + genre}>{ids.map((id) => <span key={id}>{KIND[genre].art(id)}</span>)}</div>;
