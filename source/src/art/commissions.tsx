/** Dessins paramétrés des ateliers de composition. Formes originales, sans reproduction d'œuvre existante. */
export type Sel = Record<string, string>;
const rot = (n: number, f: (i: number, a: number) => React.ReactNode) => Array.from({ length: n }, (_, i) => f(i, (i * 360) / n));

/* ---------- Enluminure ---------- */
const FOND: Record<string, string> = { azur: '#22479b', vermillon: '#b8301f', vert: '#2f7a55' };
function Bord({ m }: { m: string }) {
  const pts = [[24, 24], [24, 90], [24, 156], [24, 222], [24, 288], [24, 354], [90, 384], [156, 384], [222, 384], [278, 384]];
  if (m === 'entrelacs') return <g fill="none" strokeLinecap="round">{['#22479b', '#b8301f'].map((c, k) => <path key={c} d={`M${18 + k * 12} 14` + Array.from({ length: 15 }, (_, i) => `q${(i + k) % 2 ? -18 : 18} 12 ${0} 24`).join('') + `` + Array.from({ length: 10 }, (_, i) => `q12 ${(i + k) % 2 ? -16 : 16} 25 0`).join('')} stroke={c} strokeWidth="5" />)}</g>;
  return <g>
    <path d="M24 14C10 60 38 90 24 130S38 210 24 250 10 330 26 372C60 396 90 372 130 384S210 372 292 386" fill="none" stroke={m === 'vigne' ? '#5a7a34' : '#2f7a55'} strokeWidth="4" />
    {pts.map(([x, y], i) => m === 'vigne'
      ? <g key={i} transform={`translate(${x} ${y}) rotate(${i % 2 ? 40 : -40})`}><path d="M0 0C-4 -12 -14 -12 -14 -4C-22 -2 -18 10 -8 8C-6 16 6 16 8 8C18 10 22 -2 14 -4C14 -12 4 -12 0 0Z" fill="#5a8a3a" />{[[14, 12], [20, 12], [17, 18], [23, 18], [20, 24]].map(([a, b]) => <circle key={a + b * 9} cx={a} cy={b} r="3.6" fill="#7a2f6e" />)}</g>
      : <g key={i} transform={`translate(${x} ${y}) rotate(${i % 2 ? 60 : -30})`}><path d="M0 6C-16 2 -20 -12 -12 -20C-12 -12 -4 -14 -4 -8C-2 -18 8 -22 14 -16C8 -14 12 -6 6 -4C14 -4 18 4 12 8C8 4 4 8 0 6Z" fill={i % 3 ? '#22479b' : '#2f7a55'} /></g>)}
  </g>;
}
const DROLE: Record<string, React.ReactNode> = {
  escargot: <g><path d="M0 0c10 -2 24 0 40 0 8 0 10 -8 8 -16l4 -8M48 -16l-3 -9" fill="none" stroke="#6b4a2e" strokeWidth="5" strokeLinecap="round" /><circle cx="20" cy="-14" r="14" fill="#c98a4a" stroke="#6b4a2e" strokeWidth="2.5" /><path d="M20 -14m-8 0a8 8 0 1 1 9 8a5 5 0 1 1 1 -10" fill="none" stroke="#6b4a2e" strokeWidth="2.5" /></g>,
  lievre: <g fill="#a87b4f" stroke="#5b3d24" strokeWidth="2"><path d="M4 0C2 -14 14 -22 28 -18C32 -22 34 -26 40 -26L36 -44C40 -48 44 -40 44 -28L50 -44C54 -44 52 -32 48 -26C56 -24 56 -16 50 -14L42 -12L40 0H34L32 -8L18 -4L20 0Z" /><circle cx="48" cy="-20" r="1.4" fill="#201a2b" /><circle cx="4" cy="-8" r="4" fill="#f4ead6" /></g>,
  oiseau: <g stroke="#1b2f55" strokeWidth="2"><path d="M0 -10C10 -24 26 -28 36 -20L48 -18 37 -14C34 -4 20 0 10 -4L-6 2Z" fill="#3b6fc0" /><path d="M10 -12C18 -18 26 -14 28 -8C20 -4 14 -6 10 -12Z" fill="#b8301f" /><circle cx="34" cy="-18" r="1.6" fill="#201a2b" /><path d="M20 -2l-2 8m8 -9l1 8" /></g>,
};
export const Enluminure = (s: Sel) => {
  const or = s.or !== 'aucune', gold = '#d9a520';
  return (
    <svg viewBox="0 0 310 410" role="img" aria-label="Page enluminée"><rect width="310" height="410" fill="#f1e4c4" /><path d="M0 0H310V410H0Z" fill="none" stroke="#d6c08d" strokeWidth="8" />
      <Bord m={s.bordure} />
      {s.or === 'points' && Array.from({ length: 34 }, (_, i) => <circle key={i} cx={i < 20 ? 42 + (i % 2) * 7 : 58 + (i - 20) * 17} cy={i < 20 ? 24 + i * 18 : 362 + (i % 2) * 7} r="3.4" fill={gold} stroke="#8a6410" />)}
      <rect x="60" y="28" width="120" height="124" fill={s.or === 'fond' ? gold : FOND[s.fond]} stroke="#201a2b" strokeWidth="3" /><rect x="67" y="35" width="106" height="110" fill={s.or === 'fond' ? FOND[s.fond] : 'none'} stroke={or ? gold : '#f1e4c4'} strokeWidth="3" />
      {s.or === 'fond' && Array.from({ length: 25 }, (_, i) => <circle key={i} cx={78 + (i % 5) * 21} cy={46 + Math.floor(i / 5) * 22} r="2.5" fill={gold} />)}
      <path d="M84 46H122V54H112V122H140C148 122 152 114 154 104H162V136H84V128H94V54H84Z" fill={s.fond === 'vermillon' ? '#f4ead6' : '#c93b28'} stroke="#201a2b" strokeWidth="2" /><path d="M118 62C146 56 160 74 148 96C142 84 132 88 132 98C124 90 118 78 118 62Z" fill="#6fa35a" stroke="#201a2b" strokeWidth="1.6" /><path d="M99 58V120" stroke={or ? gold : '#8c2016'} strokeWidth="4" />
      {Array.from({ length: 6 }, (_, i) => <path key={i} d={`M194 ${42 + i * 20}h${i === 5 ? 60 : 92}`} stroke="#3a2a22" strokeWidth="6" strokeDasharray="13 3 7 4 18 4 9 3" />)}
      {Array.from({ length: 8 }, (_, i) => <path key={i} d={`M62 ${178 + i * 20}h${i === 7 ? 120 : 224}`} stroke={i === 0 ? '#b8301f' : '#3a2a22'} strokeWidth="6" strokeDasharray="11 3 21 4 8 3 15 5" />)}
      <g transform="translate(222 356)">{DROLE[s.drole]}</g>
    </svg>
  );
};

/* ---------- Lampe Art nouveau ---------- */
const VER: Record<string, [string, string]> = { ambre: ['#f3b13f', '#c9641f'], opale: ['#bfe3cf', '#4f9c8a'], mauve: ['#d9b3e0', '#8653a3'] };
export const LampeFleur = (s: Sel) => {
  const [c1, c2] = VER[s.verre];
  const abat: Record<string, string> = { corolle: 'M80 176C64 130 92 84 150 78C208 84 236 130 220 176C206 164 194 168 184 180C172 166 160 166 150 180C140 166 128 166 116 180C106 168 94 164 80 176Z', dome: 'M70 170C70 106 108 70 150 70S230 106 230 170C204 182 96 182 70 170Z', ombelle: 'M56 152C76 104 116 88 150 88S224 104 244 152C224 146 214 156 204 166C190 152 176 156 166 168C158 156 142 156 134 168C124 156 110 152 96 166C86 156 76 146 56 152Z' };
  const pied: Record<string, React.ReactNode> = {
    tige: <><path d="M150 170C142 230 160 270 150 340" stroke="#3f5a3a" strokeWidth="11" fill="none" strokeLinecap="round" /><path d="M150 290C120 270 108 236 116 214C140 226 152 256 150 290ZM151 316C182 300 196 268 190 246C166 256 152 284 151 316Z" fill="#5f8450" stroke="#2d4229" strokeWidth="2" /></>,
    racines: <path d="M142 170C146 220 132 250 138 286C130 316 104 330 78 344C110 346 128 338 146 322C150 336 150 342 150 346C154 338 156 330 158 322C174 338 196 346 222 344C194 330 172 316 164 286C168 250 152 220 158 170Z" fill="#6b4a33" stroke="#3b2618" strokeWidth="2.5" />,
    vague: <path d="M144 170C130 210 176 236 156 276C146 298 104 296 92 336C130 350 176 350 212 336C222 300 188 298 182 276C172 240 146 214 158 170Z" fill="#48758a" stroke="#1f3f4f" strokeWidth="2.5" />,
  };
  const motif: Record<string, React.ReactNode> = {
    libellule: [[112, 132, -18], [186, 126, 22]].map(([x, y, a]) => <g key={x} transform={`translate(${x} ${y}) rotate(${a})`}><path d="M0 -8C-20 -26 -34 -20 -30 -12S-12 -4 0 -4C12 -4 28 -4 30 -12S20 -26 0 -8ZM0 -2C-16 -2 -28 6 -22 12S-6 8 0 2C6 8 16 18 22 12S16 -2 0 -2Z" fill="#eaf6f4" opacity=".85" stroke="#23364a" strokeWidth="1.4" /><path d="M0 -14V32" stroke="#23364a" strokeWidth="4.5" strokeLinecap="round" /></g>),
    glycine: [96, 124, 152, 180, 206].map((x, i) => <g key={x}>{[0, 1, 2, 3, 4].map((k) => <ellipse key={k} cx={x + (k % 2 ? 4 : -4)} cy={104 + (i % 2) * 8 + k * 12} rx={8.5 - k * 1.2} ry="7" fill={k % 2 ? '#6f4a9e' : '#a385cc'} stroke="#43296b" strokeWidth="1" />)}</g>),
    ginkgo: [[110, 128, -20], [150, 112, 0], [190, 130, 24], [134, 154, 10], [172, 156, -14]].map(([x, y, a]) => <g key={x} transform={`translate(${x} ${y}) rotate(${a})`}><path d="M0 14V4C-20 4 -22 -12 -16 -18C-8 -12 -2 -14 0 -8C2 -14 8 -12 16 -18C22 -12 20 4 0 4" fill="#e2c33a" stroke="#6b5313" strokeWidth="1.6" /></g>),
  };
  return (
    <svg viewBox="0 0 300 370" role="img" aria-label="Lampe Art nouveau"><defs><radialGradient id="halo"><stop stopColor={c1} stopOpacity=".75" /><stop offset="1" stopColor={c1} stopOpacity="0" /></radialGradient><linearGradient id="ver" x1="0" y1="0" x2="0" y2="1"><stop stopColor={c2} /><stop offset="1" stopColor={c1} /></linearGradient></defs>
      <rect width="300" height="370" fill="#26332c" /><path d="M0 370V60C20 10 60 40 40 110S70 240 30 300M300 370V60C280 10 240 40 260 110S230 240 270 300" fill="none" stroke="#3b5143" strokeWidth="10" strokeLinecap="round" />
      <circle cx="150" cy="150" r="150" fill="url(#halo)" /><ellipse cx="150" cy="346" rx="110" ry="12" fill="#151d18" />{pied[s.pied]}<path d={abat[s.abat]} fill="url(#ver)" stroke="#2b2118" strokeWidth="4" strokeLinejoin="round" />{motif[s.motif]}<path d="M138 80C140 60 160 60 162 80Z" fill="#6b4a33" stroke="#2b2118" strokeWidth="2.5" /></svg>
  );
};

/* ---------- Parfum : paysage olfactif abstrait ---------- */
export const ACCORDS: Record<string, { nom: string; sub: string; c: string; f: 'feuille' | 'fleur' | 'fruit' | 'bois' | 'racine' | 'resine' }> = {
  bergamote: { nom: 'Bergamote', sub: 'zeste vif, hespéridé', c: '#cddc4a', f: 'fruit' }, menthe: { nom: 'Menthe', sub: 'verte et fraîche', c: '#5fbf8f', f: 'feuille' }, poivre: { nom: 'Poivre rose', sub: 'pétillant, épicé', c: '#e2787a', f: 'fruit' },
  rose: { nom: 'Rose de mai', sub: 'florale, miellée', c: '#e58aa6', f: 'fleur' }, jasmin: { nom: 'Jasmin', sub: 'floral, solaire', c: '#f4ecc0', f: 'fleur' }, lavande: { nom: 'Lavande', sub: 'aromatique, herbacée', c: '#8f83c9', f: 'fleur' },
  cedre: { nom: 'Cèdre', sub: 'boisé, sec', c: '#a8704a', f: 'bois' }, vetiver: { nom: 'Vétiver', sub: 'racine, terre humide', c: '#6d7a45', f: 'racine' }, ciste: { nom: 'Ciste', sub: 'résineux, ambré', c: '#c07f2c', f: 'resine' },
};
const Forme = ({ f, c, x, y, s }: { f: string; c: string; x: number; y: number; s: number }) => <g transform={`translate(${x} ${y}) scale(${s})`} fill={c} stroke="#2b1c26" strokeWidth="1.4">{
  f === 'fleur' ? <>{rot(6, (i, a) => <ellipse key={i} cx="0" cy="-13" rx="7.5" ry="12" transform={`rotate(${a})`} />)}<circle r="6" fill="#f3c33b" /></> : f === 'fruit' ? <><circle r="17" /><path d="M0 -17c4 -9 12 -10 16 -8c-3 7 -9 10 -16 8Z" fill="#4e8a45" /><circle r="11" fill="none" stroke="#fff" opacity=".6" /></> : f === 'feuille' ? <><path d="M0 20C-18 6 -14 -14 0 -22C14 -14 18 6 0 20Z" /><path d="M0 20V-14M0 4l-8 -7M0 4l8 -7M0 -6l-6 -6M0 -6l6 -6" fill="none" /></> : f === 'bois' ? <><circle r="18" /><circle r="12" fill="none" /><circle r="6" fill="none" /></> : f === 'racine' ? <path d="M-4 -20C-2 -4 -16 4 -18 20C-8 14 -4 8 -2 0C-2 10 0 16 2 24C6 12 4 6 4 -2C8 8 14 12 20 14C16 0 4 -4 6 -20Z" /> : <path d="M0 -20C12 -4 15 4 12 12C8 22 -8 22 -12 12C-15 4 -12 -4 0 -20Z" />}</g>;
export const Parfum = (s: Sel) => {
  const T = ACCORDS[s.tete], C = ACCORDS[s.coeur], F = ACCORDS[s.fond];
  return (
    <svg viewBox="0 0 340 330" role="img" aria-label="Paysage du parfum"><rect width="340" height="330" fill={F.c} />
      <path d="M0 232C60 206 110 250 170 224S290 210 340 236V0H0Z" fill={C.c} /><path d="M0 118C70 88 120 132 180 108S290 96 340 122V0H0Z" fill={T.c} />
      {[[50, 46], [128, 66], [214, 40], [292, 70]].map(([x, y], i) => <Forme key={i} f={T.f} c={i % 2 ? '#ffffffb0' : T.c} x={x} y={y} s={i % 2 ? 0.9 : 1.15} />)}
      {[[42, 162], [122, 180], [208, 158], [294, 176]].map(([x, y], i) => <Forme key={i} f={C.f} c={i % 2 ? C.c : '#ffffffc0'} x={x} y={y} s={i % 2 ? 1.35 : 1.05} />)}
      {[[62, 286], [150, 276], [236, 290], [308, 272]].map(([x, y], i) => <Forme key={i} f={F.f} c={i % 2 ? '#ffffff90' : F.c} x={x} y={y} s={1.25} />)}
      <g fontSize="15" fontWeight="700" fill="#201a2b"><text x="10" y="22">Tête</text><text x="10" y="140">Cœur</text><text x="10" y="256">Fond</text></g></svg>
  );
};

/* ---------- Façade Art déco ---------- */
const PIERRE: Record<string, [string, string, string]> = { brique: ['#b1533a', '#e8d2ae', '#6e2c1d'], pierre: ['#e3d8c0', '#b39a6c', '#5c5140'], ciment: ['#d4dbe0', '#2f7f86', '#27343f'] };
export const Facade = (s: Sel) => {
  const [m, o, d] = PIERRE[s.matiere];
  const prof: Record<string, [number, number, number][]> = { gradins: [[70, 40, 200], [100, 40, 140], [130, 30, 80]], arrondi: [[64, 90, 212]], fronton: [[60, 60, 220], [135, 60, 70]] };
  const bay = (x: number) => <g key={x}>{[190, 250, 310].map((y) => <g key={y}><rect x={x} y={y} width="34" height="44" fill="#28485c" stroke={d} strokeWidth="3" /><path d={`M${x + 17} ${y}v44M${x} ${y + 22}h34`} stroke={o} strokeWidth="2.5" /></g>)}</g>;
  const mot = (x: number, y: number, k: number) => <g transform={`translate(${x} ${y}) scale(${k})`} fill="none" stroke={o} strokeWidth="4">{s.motif === 'eventail' ? <>{[10, 20, 30].map((r) => <path key={r} d={`M${-r} 0A${r} ${r} 0 0 1 ${r} 0`} />)}{[-60, -30, 0, 30, 60].map((a) => <path key={a} d="M0 0V-32" transform={`rotate(${a})`} />)}</> : s.motif === 'chevrons' ? [0, 11, 22].map((t) => <path key={t} d={`M-30 ${-t}L0 ${-t - 16}L30 ${-t}`} strokeWidth="5" />) : <>{rot(8, (i, a) => <path key={i} d="M0 -20C-9 -26 -6 -36 0 -38C6 -36 9 -26 0 -20Z" fill={o} stroke="none" transform={`translate(0 -18) scale(.62) rotate(${a})`} />)}<circle cy="-18" r="7" fill={o} stroke="none" /></>}</g>;
  return (
    <svg viewBox="0 0 340 400" role="img" aria-label="Façade Art déco"><rect width="340" height="400" fill="#f0b05a" /><path d="M170 150L0 40V0H50ZM170 150L110 0H150ZM170 150L190 0H230ZM170 150L290 0H340V40Z" fill="#f7cd86" /><path d="M0 330H340V400H0Z" fill="#3c3a4c" />
      <rect x="40" y="130" width="260" height="236" fill={m} stroke={d} strokeWidth="3" />
      {s.profil === 'arrondi' ? <path d="M64 132C64 60 276 60 276 132Z" fill={m} stroke={d} strokeWidth="3" /> : s.profil === 'fronton' ? <path d="M40 132L40 104 120 104 170 58 220 104 300 104 300 132Z" fill={m} stroke={d} strokeWidth="3" /> : prof.gradins.map(([x, h, w], i) => <rect key={i} x={x} y={130 - (i + 1) * 28} width={w} height={h} fill={m} stroke={d} strokeWidth="3" />)}
      {s.matiere === 'brique' && Array.from({ length: 23 }, (_, i) => <path key={i} d={`M42 ${140 + i * 10}h256`} stroke={d} strokeWidth="1" opacity=".5" />)}
      {[58, 100, 206, 248].map(bay)}{mot(170, 124, 1.15)}{[75, 117, 223, 265].map((x) => <g key={x}>{mot(x, 178, 0.46)}</g>)}
      <rect x="146" y="180" width="48" height="186" fill={d} />{s.rythme === 'verticale' ? [152, 164, 176, 186].map((x) => <path key={x} d={`M${x} 172V290`} stroke={o} strokeWidth="5" />) : [190, 210, 230, 250, 270, 288].map((y) => <path key={y} d={`M40 ${y + 46}H300M146 ${y}h48`} stroke={o} strokeWidth="4" opacity=".9" />)}
      <path d="M152 366V310a18 18 0 0 1 36 0v56Z" fill={o} /><path d="M170 294V366" stroke={d} strokeWidth="3" /><path d="M28 366H312V378H28Z" fill={d} /></svg>
  );
};

/* ---------- Silhouette de couture ---------- */
const TON: Record<string, [string, string]> = { garance: ['#a82f4a', '#6e1730'], ciel: ['#8fbce0', '#3f6f9c'], safran: ['#efb23a', '#a86d10'], encre: ['#39345c', '#1a1733'] };
export const Silhouette = (s: Sel) => {
  const [c, o] = TON[s.couleur];
  const jupe: Record<string, string> = { corolle: 'M128 172C110 210 56 270 36 326C90 350 210 350 264 326C244 270 190 210 172 172Z', droite: 'M124 172C118 230 120 290 118 340C140 346 160 346 182 340C180 290 182 230 176 172Z', trapeze: 'M126 172C116 220 92 280 80 334C120 346 180 346 220 334C208 280 184 220 174 172Z' };
  const plis = s.volume === 'corolle' ? [70, 100, 130, 170, 200, 230] : s.volume === 'droite' ? [132, 150, 168] : [104, 126, 150, 174, 196];
  return (
    <svg viewBox="0 0 300 380" role="img" aria-label="Silhouette de couture"><rect width="300" height="380" fill="#e9dfe6" /><path d="M0 330H300V380H0Z" fill="#cdbccb" /><path d="M150 96a112 112 0 1 0 .1 0Z" fill="#f7f1f4" />
      <defs><pattern id="gaze" width="7" height="7" patternUnits="userSpaceOnUse"><path d="M0 0H7M0 0V7" stroke="#fff" strokeWidth="1.2" opacity=".55" /></pattern><pattern id="laine" width="8" height="8" patternUnits="userSpaceOnUse"><path d="M0 8L8 0M0 4L4 0M4 8L8 4" stroke={o} strokeWidth="1.5" opacity=".6" /></pattern></defs>
      <path d="M142 338V356M158 338V356" stroke="#6b4a4a" strokeWidth="8" strokeLinecap="round" />
      <g fill="#b98a72"><ellipse cx="150" cy="52" rx="15" ry="20" /><rect x="144" y="66" width="12" height="20" /></g><path d="M134 50C132 28 168 26 167 50C160 40 146 40 134 50Z" fill="#33202a" /><circle cx="164" cy="34" r="9" fill="#33202a" />
      <path d="M120 98C104 130 100 170 96 204M180 98C200 128 206 160 190 190" stroke="#b98a72" strokeWidth="11" fill="none" strokeLinecap="round" />
      <path d={jupe[s.volume]} fill={c} stroke={o} strokeWidth="3" opacity={s.matiere === 'gaze' ? 0.82 : 1} />{s.matiere !== 'satin' && <path d={jupe[s.volume]} fill={`url(#${s.matiere})`} />}
      {s.drape === 'plis' && plis.map((x) => <path key={x} d={`M${150 + (x - 150) * 0.3} 176L${x} 336`} stroke={o} strokeWidth="3" />)}
      {s.drape === 'biais' && [0, 1, 2, 3].map((i) => <path key={i} d={`M${130 - i * 4} ${196 + i * 34}C150 ${214 + i * 34} 166 ${218 + i * 36} ${178 + i * 5} ${204 + i * 40}`} stroke={o} strokeWidth="3" fill="none" />)}
      {s.matiere === 'satin' && <path d={s.volume === 'corolle' ? 'M110 220C92 260 76 290 70 326' : 'M136 190C130 240 132 290 130 330'} stroke="#fff" strokeWidth="7" opacity=".55" fill="none" strokeLinecap="round" />}
      <path d="M122 96C132 90 142 92 150 100C158 92 168 90 178 96C180 124 172 150 174 174H126C128 150 120 124 122 96Z" fill={c} stroke={o} strokeWidth="3" />{s.matiere !== 'satin' && <path d="M122 96C132 90 142 92 150 100C158 92 168 90 178 96C180 124 172 150 174 174H126C128 150 120 124 122 96Z" fill={`url(#${s.matiere})`} />}
      <path d="M125 168H175V178H125Z" fill={o} /></svg>
  );
};
export const COMMISSION_ART: Record<string, (s: Sel) => React.ReactNode> = { enluminure: Enluminure, 'lampe-fleur': LampeFleur, parfum: Parfum, facade: Facade, silhouette: Silhouette };
