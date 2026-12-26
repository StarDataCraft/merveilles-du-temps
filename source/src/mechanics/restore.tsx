import { useMemo, useState } from 'react';
import type { MechProps } from '../core/types';
import { mosaicFull, mosaicTargets, restoreErrors, rosaceColor, rosaceTargets, type MosaicCfg, type RosaceCfg } from './logic';
import { Check, Options, hit, useHint } from './kit';

export const VERRES: Record<string, [string, string]> = { bleu: ['Bleu', '#1f4fa8'], rouge: ['Rouge', '#b3202c'], or: ['Jaune', '#e8b021'], vert: ['Vert', '#2b7d4f'], violet: ['Violet', '#6b3f8f'], blanc: ['Blanc', '#e9eef0'] };
export const TESSELLES: Record<string, [string, string]> = { N: ['Noir', '#2b2a2e'], B: ['Blanc', '#efe8da'], R: ['Rouge', '#a13c2c'], O: ['Ocre', '#d59a3c'], V: ['Bleu-gris', '#5f7f92'] };

/* ---- Dessins ---- */
const pol = (r: number, a: number) => `${(170 + r * Math.sin(a)).toFixed(1)} ${(170 - r * Math.cos(a)).toFixed(1)}`;
function petal(n: number, i: number, r0: number, r1: number, round: boolean) {
  const a0 = ((i - 0.5) * 2 * Math.PI) / n + 0.02, a1 = ((i + 0.5) * 2 * Math.PI) / n - 0.02, am = (a0 + a1) / 2;
  if (round) return `M${pol(r0, am)}L${pol(r1 * 0.78, a0)}Q${pol(r1 * 1.06, a0 + (am - a0) * 0.35)} ${pol(r1, am)}Q${pol(r1 * 1.06, a1 - (a1 - am) * 0.35)} ${pol(r1 * 0.78, a1)}Z`;
  return `M${pol(r0, a0)}A${r0} ${r0} 0 0 1 ${pol(r0, a1)}L${pol(r1, a1)}A${r1} ${r1} 0 0 0 ${pol(r1, a0)}Z`;
}
export function RosaceArt({ cfg, placed, sel, onCell, marks, light }: { cfg: RosaceCfg; placed: Record<string, string>; sel?: string; onCell?: (k: string) => void; marks?: string[]; light?: boolean }) {
  const R = [[26, 62], [66, 106], [110, 160]]; const all = !cfg.gaps.length; const gap = new Set(cfg.gaps.map((g) => g.join('-')));
  return (
    <svg viewBox="0 0 340 340" role="group" aria-label="Rosace de verre">
      <circle cx="170" cy="170" r="169" fill="#b9b3a6" /><circle cx="170" cy="170" r="164" fill="#191722" />
      {cfg.rings.map((_, r) => Array.from({ length: cfg.n }, (_, i) => {
        const k = `${r}-${i}`, open = gap.has(k) || all, name = open ? placed[k] : rosaceColor(cfg, r, i), c = name ? VERRES[name][1] : '#3a3646';
        const d = petal(cfg.n, i, R[r][0], R[r][1], r === 2);
        return <g key={k} {...(open && onCell ? hit(`Anneau ${r + 1}, fragment ${i + 1}${name ? ' : ' + VERRES[name][0] : ' : vide'}`, () => onCell(k), sel === k) : {})}>
          <path d={d} fill={c} stroke={sel === k ? '#fff' : '#191722'} strokeWidth={sel === k ? 5 : 2.5} strokeDasharray={open && !name && sel !== k ? '5 4' : undefined} style={open && !name ? { stroke: sel === k ? '#fff' : '#b9b3a6' } : undefined} />
          {name && <path d={petal(cfg.n, i, R[r][0] + 6, R[r][0] + (R[r][1] - R[r][0]) * 0.55, false)} fill="#fff" opacity={light ? 0.32 : 0.13} pointerEvents="none" />}
          {marks?.includes(k) && <circle cx={pol((R[r][0] + R[r][1]) / 2, (i * 2 * Math.PI) / cfg.n).split(' ')[0]} cy={pol((R[r][0] + R[r][1]) / 2, (i * 2 * Math.PI) / cfg.n).split(' ')[1]} r="8" fill="none" stroke="#fff" strokeWidth="4" pointerEvents="none" />}
        </g>;
      }))}
      <circle cx="170" cy="170" r="22" fill={VERRES.or[1]} stroke="#191722" strokeWidth="3" /><path d="M170 154l5 11 12 1-9 8 3 12-11-6-11 6 3-12-9-8 12-1Z" fill="#b3202c" />
    </svg>
  );
}
export function MosaicArt({ quarter, gaps, placed, sel, onCell, marks }: { quarter: string[]; gaps: [number, number][] | null; placed: Record<string, string>; sel?: string; onCell?: (k: string) => void; marks?: string[] }) {
  const f = mosaicFull(quarter), n = f.length, s = 340 / n, gap = new Set((gaps ?? []).map((g) => g.join('-')));
  return (
    <svg viewBox="0 0 340 340" role="group" aria-label="Mosaïque">
      <rect width="340" height="340" fill="#cbbfa8" />
      {f.map((row, r) => [...row].map((ch, c) => {
        const k = `${r}-${c}`, open = gaps === null || gap.has(k), v = open ? placed[k] : ch, j = ((r * 7 + c * 13) % 5) - 2, x = c * s + 1.6, y = r * s + 1.6, w = s - 3.2;
        const inner = v ? [0, 1, 2, 3].map((q) => { const h = w / 2 - 0.9, qx = x + (q % 2) * (w / 2 + 0.5), qy = y + (q > 1 ? w / 2 + 0.5 : 0); return <rect key={q} x={qx} y={qy} width={h} height={h} rx="1.6" fill={TESSELLES[v][1]} transform={`rotate(${(j + q - 1.5) * 1.6} ${qx + h / 2} ${qy + h / 2})`} />; }) : null;
        return <g key={k} {...(open && onCell ? hit(`Rang ${r + 1}, colonne ${c + 1}${v ? ' : ' + TESSELLES[v][0] : ' : vide'}`, () => onCell(k), sel === k) : {})}>
          {open && <rect x={x} y={y} width={w} height={w} fill={v ? 'transparent' : '#9d917c'} stroke={sel === k ? '#201a2b' : v ? 'none' : '#fff'} strokeWidth={sel === k ? 5 : 2} />}{inner}
          {sel === k && <rect x={x + 1} y={y + 1} width={w - 2} height={w - 2} fill="none" stroke="#fff" strokeWidth="2.5" pointerEvents="none" />}
          {marks?.includes(k) && <circle cx={x + w / 2} cy={y + w / 2} r={w / 4} fill="none" stroke="#fff" strokeWidth="4" pointerEvents="none" />}
        </g>;
      }))}
    </svg>
  );
}

export function Restore({ level, cfg, hint, free, init, miss, solve, keep }: MechProps) {
  const glass = level.mecanique === 'rosace'; const names = glass ? VERRES : TESSELLES;
  const target = useMemo(() => (glass ? rosaceTargets(cfg as RosaceCfg) : mosaicTargets(cfg as MosaicCfg)), [cfg]);
  const keys = Object.keys(target);
  const [placed, setPlaced] = useState<Record<string, string>>(init?.placed ?? {}); const [sel, setSel] = useState<string | undefined>(free ? undefined : keys[0]); const [marks, setMarks] = useState<string[]>([]);
  const [brush, setBrush] = useState(cfg.palette[0]);
  useHint(hint, (h) => {
    if (h === 3) setMarks(restoreErrors(target, placed));
    if (h === 4) { const n = restoreErrors(target, placed).slice(0, Math.ceil(keys.length / 3)); setPlaced((p) => ({ ...p, ...Object.fromEntries(n.map((k) => [k, target[k]])) })); }
    if (h === 5) { setPlaced(target); setMarks([]); }
  });
  const put = (c: string) => {
    if (free) { setBrush(c); return; }
    if (!sel) return; const p = { ...placed, [sel]: c }; setPlaced(p); setMarks((m) => m.filter((x) => x !== sel));
    const next = keys.find((k) => !p[k]); if (next) setSel(next);
  };
  const cell = (k: string) => { if (free) setPlaced((p) => ({ ...p, [k]: brush })); else setSel(k); };
  const check = () => { const e = restoreErrors(target, placed); if (!e.length) return solve(); const empty = keys.filter((k) => !placed[k]).length; setMarks(e.filter((k) => placed[k])); if (e[0]) setSel(e[0]); miss(empty ? `Il reste ${empty} emplacement${empty > 1 ? 's' : ''} à compléter.` : `${e.length === 1 ? 'Un fragment ne suit' : `${e.length} fragments ne suivent`} pas encore le motif. Je les entoure pour vous.`); };
  const fcfg = free ? (glass ? { ...cfg, gaps: [] } : cfg) : cfg;
  return (
    <>
      <div className="stage dark">{glass ? <RosaceArt cfg={fcfg} placed={placed} sel={sel} onCell={cell} marks={marks} light={!keys.some((k) => !placed[k])} /> : <MosaicArt quarter={cfg.quarter} gaps={free ? null : cfg.gaps} placed={placed} sel={sel} onCell={cell} marks={marks} />}</div>
      <p className="tip">{free ? 'Choisissez une couleur, puis touchez les emplacements.' : 'L’emplacement choisi est cerclé de blanc. Touchez une couleur pour le remplir.'}</p>
      <Options label="Couleurs" cols={3} value={free ? brush : sel ? placed[sel] ?? null : null} set={put} opts={(free ? Object.keys(names) : (cfg.palette as string[])).map((c) => ({ v: c, label: names[c][0], swatch: <i style={{ background: names[c][1] }} /> }))} />
      {free ? <div className="row"><button className="btn" onClick={() => setPlaced({})}>Effacer</button><button className="btn main" onClick={() => keep({ placed, cfg: glass ? { ...cfg, gaps: [] } : { quarter: cfg.quarter } })}>Garder cette création</button></div> : <Check onClick={check} />}
    </>
  );
}
