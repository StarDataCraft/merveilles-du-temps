import { memo } from 'react';
import { EPOQUES } from '../content/epoques';
/**
 * L'enfilade : dix portes emboîtées, une par époque, chacune avec sa forme d'arc et son pigment.
 * Avancer d'une salle, c'est franchir la porte. Dessin original.
 */
const F: Record<number, { d: string; deco: (c: string) => React.ReactNode }> = {
  1: { d: 'M-70 100C-78 60 -66 20 -58 -14C-50 -52 -30 -78 -4 -82C24 -86 42 -60 54 -34C66 -8 62 24 72 58C76 74 74 88 72 100Z', deco: (c) => <g fill="none" stroke={c} strokeWidth="2.4" opacity=".75" strokeLinecap="round"><path d="M-92 -10C-84 -20 -78 -8 -80 4M-96 40l8 -10m0 14l8 -10M80 -52C92 -44 96 -26 88 -14M84 24C92 34 98 34 100 48" /></g> },
  2: { d: 'M-60 100V-14A60 60 0 0 1 60 -14V100Z', deco: (c) => <g fill="none" stroke={c} strokeWidth="2"><path d="M-74 100V-14A74 74 0 0 1 74 -14V100" />{Array.from({ length: 13 }, (_, i) => { const a = (i * Math.PI) / 12; return <path key={i} d={`M${-60 * Math.cos(a)} ${-14 - 60 * Math.sin(a)}L${-74 * Math.cos(a)} ${-14 - 74 * Math.sin(a)}`} />; })}<path d="M-78 -14H-58M58 -14H78" strokeWidth="5" /></g> },
  3: { d: 'M-56 100V0C-56 -40 -30 -76 0 -100C30 -76 56 -40 56 0V100Z', deco: (c) => <g fill="none" stroke={c} strokeWidth="2.4"><path d="M-66 100V0C-66 -46 -36 -88 0 -114C36 -88 66 -46 66 0V100" /><path d="M0 -114V-126M-7 -120H7" /><path d="M-74 100V4M74 100V4M-76 4h18M58 4h18" strokeWidth="4" /></g> },
  4: { d: 'M-60 100V-26C-60 -62 -34 -72 0 -72S60 -62 60 -26V100Z', deco: (c) => <g fill="none" stroke={c} strokeWidth="2.4"><path d="M-82 100V-84H-68V100M68 100V-84H82V100M-90 -84H90V-98H-90Z" />{[-60, -30, 0, 30, 60].map((x) => <circle key={x} cx={x} cy="-91" r="3.6" fill={c} />)}</g> },
  5: { d: 'M-54 100V-60H54V100Z', deco: (c) => <g fill="none" stroke={c} strokeWidth="2.6"><path d="M-66 100V-72H66V100M-80 -78H80L0 -112Z" /><circle cy="-91" r="7" /></g> },
  6: { d: 'M-56 100V-40C-56 -58 -44 -52 -38 -64C-30 -82 -14 -80 0 -88C14 -80 30 -82 38 -64C44 -52 56 -58 56 -40V100Z', deco: (c) => <g fill="none" stroke={c} strokeWidth="2.6" strokeLinecap="round"><path d="M-66 100V-44C-66 -66 -50 -62 -46 -74C-38 -92 -16 -90 0 -100C16 -90 38 -92 46 -74C50 -62 66 -66 66 -44V100" /><path d="M0 -100C-16 -112 -12 -124 0 -118C12 -124 16 -112 0 -100ZM-22 -100C-36 -106 -44 -98 -42 -90M22 -100C36 -106 44 -98 42 -90" /></g> },
  7: { d: 'M-64 100V-10A64 64 0 0 1 64 -10V100Z', deco: (c) => <g fill="none" stroke={c} strokeWidth="3"><path d="M-64 100V-10A64 64 0 0 1 64 -10V100M-64 -10H64M-24 -10A24 24 0 0 1 24 -10M-44 -10A44 44 0 0 1 44 -10" />{[30, 60, 90, 120, 150].map((a) => <path key={a} d={`M${-24 * Math.cos((a * Math.PI) / 180)} ${-10 - 24 * Math.sin((a * Math.PI) / 180)}L${-64 * Math.cos((a * Math.PI) / 180)} ${-10 - 64 * Math.sin((a * Math.PI) / 180)}`} />)}</g> },
  8: { d: 'M-46 100C-46 70 -44 50 -54 20C-72 -26 -46 -84 0 -84S72 -26 54 20C44 50 46 70 46 100Z', deco: (c) => <g fill="none" stroke={c} strokeWidth="4" strokeLinecap="round"><path d="M-58 100C-58 70 -54 50 -66 18C-84 -34 -52 -98 0 -98S84 -34 66 18C54 50 58 70 58 100" /><path d="M-70 26C-92 20 -98 -4 -84 -14C-76 -18 -72 -8 -80 -4M70 26C92 20 98 -4 84 -14C76 -18 72 -8 80 -4M0 -98C-10 -114 6 -124 14 -114" strokeWidth="3" /></g> },
  9: { d: 'M-60 100V-40H-42V-62H-22V-82H22V-62H42V-40H60V100Z', deco: (c) => <g fill="none" stroke={c} strokeWidth="3.4"><path d="M-70 100V-50H-52V-72H-32V-92H32V-72H52V-50H70V100" /><path d="M-10 -96L0 -118L10 -96M-22 -96L-28 -112M22 -96L28 -112" /></g> },
  10: { d: 'M0 -84A84 84 0 0 1 60 58V100H-60V58A84 84 0 0 1 0 -84Z', deco: (c) => <g fill="none" stroke={c} strokeWidth="1.8"><circle r="96" cy="0" strokeDasharray="2 9" /><circle r="90" cy="0" /></g> },
};
const S = 0.735;
const deco = (n: number) => (EPOQUES[n - 1].encre === '#ffffff' ? '#ffffffcc' : '#201a2bb0');
/** Une salle : mur, sol, encadrement, puis la salle suivante vue à travers la porte. */
function Piece({ n, k }: { n: number; k: number }) {
  const e = EPOQUES[n - 1], f = F[n];
  return <>
    <path d="M-1200 -400H1200V100H-1200Z" fill={e.c} /><path d="M-1200 100H1200V400H-1200Z" fill={e.c2} />
    <path d={`M-52 100L-120 230H120L52 100Z`} fill="#fff6d6" opacity=".3" />{[-150, -96, 96, 150].map((x) => <path key={x} d={`M${x * 0.62} 100L${x * 1.9} 260`} stroke={e.c} strokeWidth="1.4" opacity=".55" />)}<path d="M-1200 118H1200M-1200 146H1200" stroke={e.c} strokeWidth="1.2" opacity=".45" />
    {k < 6 && f.deco(deco(n))}
    <path d={f.d} fill={e.c2} />
    <clipPath id={`porte${n}`}><path d={f.d} transform="translate(5 1) scale(.93 .985)" /></clipPath>
    <g clipPath={`url(#porte${n})`}>{n < 10 ? <g transform={`translate(2 12) scale(${S})`}><Piece n={n + 1} k={k + 1} /></g> : <><path d="M-100 -100H100V110H-100Z" fill="#fff3c8" /><path d="M-100 40Q-40 10 10 34T100 26V110H-100Z" fill="#a9c58c" /><path d="M-100 62Q-20 44 30 60T100 56V110H-100Z" fill="#6f9a63" /><circle cx="8" cy="-12" r="26" fill="#fffdf0" /></>}</g>
  </>;
}
export const Enfilade = memo(function Enfilade({ salle, anim }: { salle: number; anim?: 'avant' | 'arriere' | '' }) {
  return (
    <svg viewBox="0 0 360 420" preserveAspectRatio="xMidYMax meet" overflow="visible" className={'enfilade ' + (anim ?? '')} key={salle} role="img" aria-label={`Enfilade de salles, vue depuis la salle ${salle}`}>
      <defs><radialGradient id="jour"><stop stopColor="#fffbe6" stopOpacity=".85" /><stop offset="1" stopColor="#fff1b8" stopOpacity="0" /></radialGradient></defs>
      <g className="zoom" style={{ transformOrigin: '183px 238px' }}><g transform="translate(180 226) scale(1.58)"><Piece n={salle} k={0} /></g><circle cx="186" cy={salle < 9 ? 268 : 210} r={34 + salle * 6} fill="url(#jour)" pointerEvents="none" /></g>
    </svg>
  );
});
