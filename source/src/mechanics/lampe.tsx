import { useMemo, useState } from 'react';
import type { MechProps } from '../core/types';
import { angDiff } from './logic';
import { Options, useHint } from './kit';
import { shuffled } from '../core/engines';

/** Silhouettes originales inspirées de l'observation des animaux ; ce ne sont pas des relevés de grottes. */
export const BETES: Record<string, { nom: string; trait: string; d: string }> = {
  cheval: { nom: 'Cheval', trait: 'crinière dressée, longue queue', d: 'M6 52C10 40 22 34 40 35C52 36 60 35 68 29C74 22 78 14 85 10L88 5L91 11C98 13 104 20 108 27C109 31 105 33 101 31C96 30 93 29 90 30C86 37 84 45 80 51C79 57 80 62 79 68L83 86H77L72 69C70 64 68 60 66 58C54 61 42 60 32 57C29 64 24 68 23 74L26 87H20L16 73C16 66 17 60 15 55M6 52C3 60 3 70 5 78M66 28C70 18 76 11 84 8M70 25L66 21M74 19L70 15M79 13L76 9M94 17h1' },
  bouquetin: { nom: 'Bouquetin', trait: 'très longues cornes recourbées', d: 'M10 54C16 44 30 40 46 41C56 42 64 40 70 33C73 27 77 23 82 23C88 24 95 28 98 32C97 36 91 36 87 35C84 40 82 46 78 52C77 58 78 64 76 70L78 86H73L70 70L66 58C54 61 40 60 30 57C27 62 25 68 24 73L26 86H21L18 72C18 66 16 60 14 57L9 58ZM80 24C78 8 62 0 44 6M84 24C84 4 66 -6 46 0M74 14l-4 4M66 8l-2 5M57 5l0 5M88 35l-2 7' },
  mammouth: { nom: 'Mammouth', trait: 'dos en pente, défenses, long poil', d: 'M8 58C6 40 18 24 36 20C48 18 54 24 60 18C66 8 80 8 87 18C92 26 93 36 94 46C95 58 100 66 108 62M82 38C84 52 92 60 104 54M76 40C76 56 86 68 100 66M8 58L10 88H20L22 70M30 72L32 88H42L44 70M56 70L58 88H68L70 60M14 60l-2 12M24 62l-1 12M36 62l-1 12M48 62l-1 12M62 58l-1 10M22 70C32 74 46 74 56 70M80 26h2M70 26C66 32 68 40 74 42' },
  bison: { nom: 'Bison', trait: 'haute bosse, barbe et petites cornes', d: 'M8 50C14 38 28 34 42 32C52 20 64 10 78 14C86 17 92 24 96 32C102 40 104 50 100 58C96 62 90 60 88 56C86 64 82 68 78 66L78 74L80 88H74L70 72C64 66 58 64 52 62C42 64 34 62 28 60L26 74L28 88H22L18 74C18 66 14 60 12 56L6 62M92 28C98 26 102 20 98 14M86 24C88 18 86 12 82 10M94 38h2M90 58l-2 10M84 62l-2 9M8 50L4 40' },
  cerf: { nom: 'Cerf', trait: 'bois ramifiés, cou allongé', d: 'M10 56C18 46 32 43 48 44C58 44 64 40 68 32C70 26 74 22 80 22C86 24 92 28 95 32C93 36 87 35 83 34C81 42 80 48 76 54L74 70L77 88H72L68 71L64 60C52 62 40 61 30 59L24 72L26 88H21L17 73C18 66 15 60 13 58L8 60ZM76 22C68 14 60 14 52 4M66 16L70 4M59 12L60 0M80 22C82 12 92 8 94 -2M85 12L78 2M90 6L102 4' },
};
interface Cfg { betes: { id: string; angle: number; x: number; y: number; s: number }[]; tol: number; choix: number }
const ROCK = 'M0 0H360V300H0Z';
export function Wall({ betes, angle, found, tol, full }: { betes: Cfg['betes']; angle: number; found: string[]; tol: number; full?: boolean }) {
  const a = (angle * Math.PI) / 180, lx = 180 + Math.sin(a) * 175, ly = 150 - Math.cos(a) * 140;
  return (
    <svg viewBox="0 0 360 300" role="img" aria-label="Paroi de grotte éclairée par une lampe">
      <defs>
        <radialGradient id="lum" gradientUnits="userSpaceOnUse" cx={lx} cy={ly} r="330"><stop stopColor="#ffd48a" /><stop offset=".35" stopColor="#d08b45" /><stop offset=".75" stopColor="#6a3d27" /><stop offset="1" stopColor="#24161a" /></radialGradient>
      </defs>
      <path d={ROCK} fill="url(#lum)" />
      {['M-10 70C60 40 120 96 200 62S330 50 370 84', 'M-10 180C70 150 130 214 214 176S320 168 370 196', 'M-10 262C80 236 170 286 370 250', 'M96 -10C80 60 120 120 90 200S110 280 96 310', 'M270 -10C290 70 246 130 276 210S262 280 270 310'].map((d, i) => <g key={i} fill="none"><path d={d} stroke="#2a1517" strokeWidth="9" opacity=".22" /><path d={d} stroke="#ffe0a6" strokeWidth="3" opacity=".25" transform={`translate(${-Math.sin(a) * 4} ${Math.cos(a) * 4})`} /></g>)}
      {betes.map((b) => {
        const ok = found.includes(b.id), vis = full || ok ? 1 : Math.max(0, 1 - angDiff(angle, b.angle) / tol);
        return <g key={b.id} transform={`translate(${b.x} ${b.y}) scale(${b.s})`} opacity={vis} fill="none" strokeLinecap="round" strokeLinejoin="round" style={{ transition: 'opacity .3s' }}>
          <path d={BETES[b.id].d} stroke="#fff0c8" strokeWidth="2" opacity=".8" transform="translate(1.6 1.6)" /><path d={BETES[b.id].d} stroke={ok || full ? '#2a0f0c' : '#33191a'} strokeWidth={ok || full ? 3.6 : 2.6} />
          {(ok || full) && <path d={BETES[b.id].d} fill="#7a1f12" opacity=".28" stroke="none" />}
        </g>;
      })}
      {!full && <g transform={`translate(${Math.min(334, Math.max(26, lx))} ${Math.min(272, Math.max(34, ly))})`}><circle r="24" fill="#fff3c4" opacity=".35" /><path d="M0 -20C9 -10 8 -1 0 2C-8 -1 -9 -10 0 -20Z" fill="#fff8dc" /><path d="M-15 3h30c0 9 -7 14 -15 14s-15 -5 -15 -14Z" fill="#3b2624" stroke="#ffd48a" strokeWidth="1.5" /></g>}
    </svg>
  );
}
export function Lampe({ cfg, hint, miss, info, solve }: MechProps) {
  const c = cfg as Cfg; const [angle, setAngle] = useState(0); const [found, setFound] = useState<string[]>([]);
  const seen = c.betes.find((b) => !found.includes(b.id) && angDiff(angle, b.angle) <= c.tol * 0.4);
  const names = Object.keys(BETES);
  const opts = useMemo(() => (seen ? shuffled([seen.id, ...shuffled(names.filter((n) => n !== seen.id), seen.angle + 3).slice(0, c.choix - 1)], seen.angle + 11) : []), [seen?.id]);
  useHint(hint, (h) => {
    const left = c.betes.filter((b) => !found.includes(b.id));
    if (h >= 3 && h < 5 && left[0]) setAngle(left[0].angle);
    if (h === 4 && left[0]) { setFound((f) => [...f, left[0].id]); if (left[1]) setAngle(left[1].angle); }
    if (h === 5) setFound(c.betes.map((b) => b.id));
  });
  const say = (id: string) => { if (!seen) return; if (id === seen.id) { setFound((f) => [...f, id]); info(`Oui, un ${BETES[id].nom.toLowerCase()} : ${BETES[id].trait}.`); } else miss(`Regardons ce détail ensemble : ${BETES[seen.id].trait}.`); };
  const done = found.length === c.betes.length;
  return (
    <>
      <div className="stage dark"><Wall betes={c.betes} angle={angle} found={found} tol={c.tol} /></div>
      <p className="count">{found.length} gravure{found.length > 1 ? 's' : ''} trouvée{found.length > 1 ? 's' : ''} sur {c.betes.length}</p>
      {!done && <div className="slide"><label htmlFor="lampe">Déplacer la lampe</label><div className="row3"><button className="btn sq" aria-label="Lampe vers la gauche" onClick={() => setAngle((a) => (a + 345) % 360)}>←</button><input id="lampe" type="range" min="0" max="355" step="5" value={angle} onChange={(e) => setAngle(+e.target.value)} /><button className="btn sq" aria-label="Lampe vers la droite" onClick={() => setAngle((a) => (a + 15) % 360)}>→</button></div></div>}
      {seen && !done && <><p className="ask">Une gravure apparaît. Quel animal reconnaissez-vous ?</p><Options label="Animaux" value={null} set={say} cols={1} opts={opts.map((o) => ({ v: o, label: BETES[o].nom, sub: BETES[o].trait }))} /></>}
      {done && <button className="btn main check" onClick={solve}>Contempler la paroi</button>}
    </>
  );
}
