import { memo } from 'react';
/** Un même paysage de rivière, à toute heure. h : 6 (aube) à 21 (crépuscule). Illustration originale. */
export interface Tones { ciel: string; ciel2: string; eau: string; arbre: string; sol: string; ombre: string }
const KEYS: [number, Tones][] = [
  [6, { ciel: '#f2b8a0', ciel2: '#a9b9dd', eau: '#c3a9c4', arbre: '#56678a', sol: '#8f93a6', ombre: '#4d4f7d' }],
  [9, { ciel: '#f6e7b4', ciel2: '#9cc9e8', eau: '#a4cfdf', arbre: '#5d8f62', sol: '#b9c37a', ombre: '#4f7487' }],
  [12, { ciel: '#dff0f4', ciel2: '#6db3e6', eau: '#7cbde0', arbre: '#3f8a4c', sol: '#cfd070', ombre: '#4a7a4f' }],
  [16, { ciel: '#fbe3a0', ciel2: '#86b7e0', eau: '#9cc0cf', arbre: '#6f8f3f', sol: '#dcc062', ombre: '#6b6a9a' }],
  [19, { ciel: '#f58f4e', ciel2: '#a779b5', eau: '#e39a7a', arbre: '#5b4a6e', sol: '#b9705a', ombre: '#4b3668' }],
  [21, { ciel: '#6f5f9e', ciel2: '#232a5c', eau: '#3e4783', arbre: '#1d2446', sol: '#3a3a66', ombre: '#171a3a' }],
];
const mix = (a: string, b: string, k: number) => '#' + [1, 3, 5].map((i) => Math.round(parseInt(a.slice(i, i + 2), 16) * (1 - k) + parseInt(b.slice(i, i + 2), 16) * k).toString(16).padStart(2, '0')).join('');
export function tones(h: number): Tones {
  const i = Math.max(0, KEYS.findIndex(([k], j) => h >= k && (j === KEYS.length - 1 || h < KEYS[j + 1][0])));
  const [a, A] = KEYS[i], [b, B] = KEYS[Math.min(i + 1, KEYS.length - 1)]; const k = b === a ? 0 : (h - a) / (b - a);
  return Object.fromEntries(Object.keys(A).map((n) => [n, mix(A[n as keyof Tones], B[n as keyof Tones], k)])) as unknown as Tones;
}
const Tree = ({ x, y, s, c, o, sh }: { x: number; y: number; s: number; c: string; o: string; sh: number }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path d={`M0 0 L${sh} 6 q${sh * 0.35} 7 ${sh * 0.1} 9 L-3 3Z`} fill={o} opacity=".55" />
    <path d="M-2 2 L-1 -30 L2 -30 L3 2Z" fill={o} />
    <path d="M0 -92 C16 -78 17 -40 9 -22 C4 -14 -5 -14 -9 -22 C-17 -42 -14 -78 0 -92Z" fill={c} />
    <path d="M0 -92 C16 -78 17 -40 9 -22 C6 -17 3 -16 1 -16 C9 -42 8 -72 0 -92Z" fill={o} opacity=".35" />
  </g>
);
export const River = memo(function River({ h, t, touches = false, id }: { h: number; t?: Partial<Tones>; touches?: boolean; id: string }) {
  const T = { ...tones(h), ...t }; const sun = (h - 6) / 14; const sx = 24 + sun * 312, sy = 128 - Math.sin(sun * Math.PI) * 104; const len = h >= 20.5 ? 0 : h < 12.5 ? 70 * (12.5 - h) / 6 : -70 * (h - 12.5) / 6;
  const marks = [];
  if (touches) for (let i = 0; i < 190; i++) {
    const x = (i * 73.7) % 360, y = (i * 47.3) % 240; const c = y < 122 ? (i % 3 ? T.ciel : T.ciel2) : y < 176 ? (i % 3 ? T.eau : T.ciel) : i % 3 ? T.sol : T.arbre;
    marks.push(<path key={i} d={`M${x.toFixed(0)} ${y.toFixed(0)}q${7 + (i % 5)} ${(i % 7) - 3} ${15 + (i % 8)} ${(i % 5) - 2}`} stroke={c} strokeWidth={3.5} strokeLinecap="round" opacity=".62" fill="none" />);
  }
  return (
    <svg viewBox="0 0 360 240" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <defs><linearGradient id={`c${id}`} x1="0" y1="0" x2="0" y2="1"><stop stopColor={T.ciel2} /><stop offset="1" stopColor={T.ciel} /></linearGradient>
        <linearGradient id={`e${id}`} x1="0" y1="0" x2="0" y2="1"><stop stopColor={T.ciel} /><stop offset="1" stopColor={T.eau} /></linearGradient></defs>
      <rect width="360" height="130" fill={`url(#c${id})`} />
      {h < 20.5 ? <circle cx={sx} cy={sy} r="15" fill={h < 8 || h > 17.5 ? '#ffe2a8' : '#fffbe2'} /> : <><path d="M276 34a15 15 0 1 0 13 23a13 13 0 0 1 -13 -23Z" fill="#f2efd6" />{[[40, 30], [96, 52], [150, 22], [210, 60], [330, 26], [66, 84]].map(([x, y]) => <circle key={x} cx={x} cy={y} r="1.6" fill="#f2efd6" />)}</>}
      <path d="M0 112 C60 92 112 108 170 102 C232 94 300 90 360 106 V134 H0Z" fill={T.arbre} opacity=".5" />
      <path d="M0 124 C70 116 150 126 360 120 V240 H0Z" fill={T.sol} />
      <path d="M206 124 C150 142 96 156 10 240 H300 C286 190 262 150 232 123Z" fill={`url(#e${id})`} />
      {[150, 166, 186, 212].map((y, i) => <path key={y} d={`M${150 - i * 14} ${y}h${46 + i * 16}m16 5h${18 + i * 6}`} stroke={T.ciel} strokeWidth="2.4" strokeLinecap="round" opacity=".7" />)}
      <Tree x={300} y={136} s={0.55} c={T.arbre} o={T.ombre} sh={len} /><Tree x={272} y={146} s={0.75} c={T.arbre} o={T.ombre} sh={len} /><Tree x={318} y={176} s={1.25} c={T.arbre} o={T.ombre} sh={len} />
      <Tree x={44} y={150} s={0.8} c={T.arbre} o={T.ombre} sh={len} />
      {touches && marks}
      <g transform="translate(176 188)"><path d="M-26 0h52c-3 9 -9 13 -16 13h-22c-8 0 -12 -5 -14 -13Z" fill={T.ombre} /><path d="M-22 3h44" stroke={T.ciel} strokeWidth="1.8" opacity=".8" /></g>
    </svg>
  );
});
