/** Règles pures de chaque mécanique. Aucune dépendance à l'interface : tout est testable. */

/* ===== Restauration par symétrie (vitrail, mosaïque) ===== */
export interface RosaceCfg { n: number; rings: string[][]; gaps: [number, number][]; palette: string[] }
export const rosaceColor = (c: RosaceCfg, ring: number, i: number) => c.rings[ring][i % c.rings[ring].length];
export const rosaceTargets = (c: RosaceCfg): Record<string, string> => Object.fromEntries(c.gaps.map(([r, i]) => [`${r}-${i}`, rosaceColor(c, r, i)]));
export interface MosaicCfg { quarter: string[]; gaps: [number, number][]; palette: string[] }
/** Déploie un quart de motif (n × n) en un motif complet (2n-1 × 2n-1) par double miroir. */
export function mosaicFull(q: string[]): string[] {
  const row = (s: string) => s + s.slice(0, -1).split('').reverse().join('');
  const top = q.map(row);
  return [...top, ...top.slice(0, -1).reverse()];
}
export const mosaicTargets = (c: MosaicCfg): Record<string, string> => { const f = mosaicFull(c.quarter); return Object.fromEntries(c.gaps.map(([r, k]) => [`${r}-${k}`, f[r][k]])); };
export const restoreErrors = (target: Record<string, string>, placed: Record<string, string>) => Object.keys(target).filter((k) => placed[k] !== target[k]);

/* ===== Aqueduc ===== */
export interface AqueducCfg { start: number; end: number; n: number; ground: number[]; fixed?: Record<number, number>; init: number[]; max: number }
/** hauteurs complètes : départ, piles, arrivée. Pente admise : 1 ou 2 crans par travée. */
export function flow(c: AqueducCfg, h: number[]): { ok: boolean; at: number; why: '' | 'monte' | 'stagne' | 'ravine' } {
  const all = [c.start, ...h, c.end];
  for (let i = 1; i < all.length; i++) {
    const d = all[i - 1] - all[i];
    if (d < 0) return { ok: false, at: i, why: 'monte' };
    if (d === 0) return { ok: false, at: i, why: 'stagne' };
    if (d > 2) return { ok: false, at: i, why: 'ravine' };
  }
  return { ok: true, at: all.length - 1, why: '' };
}
export function solveAqueduc(c: AqueducCfg): number[] | null {
  const go = (i: number, prev: number, acc: number[]): number[] | null => {
    if (i === c.n) { const d = prev - c.end; return d === 1 || d === 2 ? acc : null; }
    const opts = c.fixed?.[i] !== undefined ? [c.fixed[i]] : [prev - 1, prev - 2];
    for (const o of opts) { if (prev - o < 1 || prev - o > 2 || o < 0) continue; const r = go(i + 1, o, [...acc, o]); if (r) return r; }
    return null;
  };
  return go(0, c.start, []);
}

/* ===== Voûtes et contreforts (modèle volontairement simplifié) ===== */
export interface Nef { arc: 'plein' | 'brise'; haut: number; mur: 'epais' | 'mince'; appui: 'aucun' | 'contrefort' | 'arcboutant'; baie: 'petite' | 'grande' }
export interface NefCfg { haut: number; lumiere: number; init: Nef; sol: Nef }
export function nef(s: Nef) {
  const poussee = (s.arc === 'plein' ? 1 : 0.65) * (1 + 0.18 * (s.haut - 1));
  const resist = (s.mur === 'epais' ? 0.8 : 0.35) - (s.baie === 'grande' ? 0.25 : 0) + (s.appui === 'contrefort' ? 0.3 : s.appui === 'arcboutant' ? 0.95 : 0);
  const lumiere = Math.max(0, (s.baie === 'grande' ? 3 : 1) + s.haut * 0.5 - (s.mur === 'epais' ? 0.5 : 0));
  return { poussee, resist, stable: resist >= poussee - 1e-9, lumiere };
}
export function nefCheck(c: NefCfg, s: Nef): string {
  const r = nef(s);
  if (!r.stable) return r.poussee - r.resist > 0.4 ? 'Les voûtes repoussent fortement les murs vers l’extérieur. Il faut un appui plus efficace, ou un arc qui pousse moins.' : 'Les murs s’écartent un peu. Un petit changement suffirait à les retenir.';
  if (s.haut < c.haut) return 'La nef tient debout ! Le chapitre la souhaite cependant un peu plus haute.';
  if (r.lumiere < c.lumiere) return 'La nef tient, mais elle reste sombre. Où la lumière pourrait-elle entrer davantage ?';
  return '';
}

/* ===== Ordre (broderie, heures, cinéma) ===== */
export interface OrderCfg { items: string[]; start: string[]; before?: [string, string, string][] } // before : a avant b, sinon message
export function orderCheck(c: OrderCfg, order: string[]): string {
  if (c.before) { for (const [a, b, m] of c.before) { const i = order.indexOf(a), j = order.indexOf(b); if (i >= 0 && j >= 0 && i > j) return m; } return ''; }
  const k = order.findIndex((x, i) => x !== c.items[i]);
  return k < 0 ? '' : `ordre:${k}`;
}

/* ===== Engrenages ===== */
export interface Wheel { in: number; out: number } // roue menée, roue menante du même axe
export interface GearCfg { moteur: number; options: Wheel[]; max: number; sens: 1 | -1; vitesse: number | null; init: Wheel[]; sol: Wheel[] }
export function train(moteur: number, ws: Wheel[]) {
  let v = 1, d = 1, out = moteur; const each: { v: number; d: number }[] = [];
  for (const w of ws) { v = (v * out) / w.in; d = -d; out = w.out; each.push({ v, d }); }
  return { v, d, each };
}
export function gearCheck(c: GearCfg, ws: Wheel[]): string {
  if (!ws.length) return 'Il faut au moins une roue entre la manivelle et la figurine.';
  const r = train(c.moteur, ws);
  if (r.d !== c.sens) return 'La figurine tourne, mais dans l’autre sens. Que se passe-t-il quand on ajoute ou retire une roue ?';
  if (c.vitesse !== null && Math.abs(r.v - c.vitesse) > 1e-6) return r.v > c.vitesse ? 'Le sens est bon, mais la figurine tourne trop vite.' : 'Le sens est bon, mais la figurine tourne trop lentement.';
  return '';
}

/* ===== Jardin à la française ===== */
export type Plant = '' | 'allee' | 'bassin' | 'parterre' | 'if' | 'bosquet' | 'statue';
export interface GardenCfg { rows: number; cols: number; miroir: boolean; varietes: number; bassins: number; paliers: boolean; sol: Plant[][] }
export const TALL: Record<Plant, number> = { '': 0, allee: 0, bassin: 0, parterre: 0, if: 1, statue: 1, bosquet: 2 };
/** Rangée 0 : la plus proche de la terrasse. */
export function gardenCheck(c: GardenCfg, g: Plant[][]): string {
  const mid = (c.cols - 1) / 2;
  if (g.some((r) => r.some((x) => !x))) return 'Il reste des parcelles vides. Une simple allée peut convenir.';
  for (const r of g) for (let k = 0; k < mid; k++) if (r[k] !== r[c.cols - 1 - k]) return 'Les deux côtés ne se répondent pas encore. L’axe central agit comme un miroir.';
  if (g.some((r) => TALL[r[mid]] > 0)) return 'Quelque chose arrête le regard au centre. L’axe doit rester dégagé jusqu’à l’horizon.';
  let seen = 0;
  for (let k = 0; k < c.cols; k++) { let hidden = false; for (const r of g) { if (r[k] === 'bassin' && !hidden) seen++; if (TALL[r[k]] === 2) hidden = true; } }
  if (seen < c.bassins) return 'De la terrasse, on ne voit pas assez de bassins. Un bosquet cache tout ce qui se trouve derrière lui.';
  if (new Set(g.flat().filter((x) => x && x !== 'allee')).size < c.varietes) return `Le jardin est harmonieux, mais un peu uniforme. Il souhaite au moins ${c.varietes} éléments différents, en plus des allées.`;
  if (c.paliers) for (let k = 0; k < c.cols; k++) for (let r = 1; r < c.rows; r++) if (TALL[g[r][k]] < TALL[g[r - 1][k]]) return 'Un élément haut masque un élément plus bas placé derrière lui. Les hauteurs doivent monter en s’éloignant.';
  return '';
}

/* ===== Perspective ===== */
export interface PerspCfg { horizon: number; figs: { x: number; sol: number }[]; ref: { x: number; sol: number; h: number }; cache?: boolean }
/** Hauteur apparente juste d'un personnage de même taille, selon la distance de ses pieds à l'horizon. */
export const perspHeight = (c: PerspCfg, sol: number) => (c.ref.h * (sol - c.horizon)) / (c.ref.sol - c.horizon);
export const perspOk = (c: PerspCfg, i: number, h: number) => Math.abs(h - perspHeight(c, c.figs[i].sol)) <= Math.max(4, perspHeight(c, c.figs[i].sol) * 0.08);

/* ===== Pascaline ===== */
/** Avance une roue d'un cran ; la retenue se propage vers la gauche ; le dépassement de la dernière roue disparaît. digits[0] = unités */
export function pasc(d: number[], w: number): number[] {
  const r = d.slice(); let i = w;
  while (i < r.length) { r[i]++; if (r[i] < 10) break; r[i] = 0; i++; }
  return r;
}
export const digits = (n: number, len: number) => Array.from({ length: len }, (_, i) => Math.floor(n / 10 ** i) % 10);
export const pascMoves = (from: number, to: number, len: number) => digits((((to - from) % 10 ** len) + 10 ** len) % 10 ** len, len);

/* ===== Triangulation ===== */
export interface Pt { x: number; y: number }
export const bearing = (a: Pt, b: Pt) => { const d = (Math.atan2(b.x - a.x, a.y - b.y) * 180) / Math.PI; return (d + 360) % 360; };
export const angDiff = (a: number, b: number) => { const d = Math.abs(a - b) % 360; return d > 180 ? 360 - d : d; };

/* ===== Mélange optique ===== */
const lin = (v: number) => { v /= 255; return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; };
const unlin = (v: number) => Math.round(255 * (v <= 0.0031308 ? 12.92 * v : 1.055 * v ** (1 / 2.4) - 0.055));
export const rgb = (h: string) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
/** À distance, l'œil fait la moyenne des lumières de points voisins : k points de a pour 4. */
export function optical(a: string, b: string, k: number): string {
  const A = rgb(a), B = rgb(b); return '#' + A.map((x, i) => unlin((lin(x) * k + lin(B[i]) * (4 - k)) / 4).toString(16).padStart(2, '0')).join('');
}
export const colorDist = (a: string, b: string) => { const A = rgb(a), B = rgb(b); return Math.sqrt(A.reduce((s, x, i) => s + (x - B[i]) ** 2, 0)); };

/* ===== Jacquard ===== */
/** Les cartes défilent en boucle ; « miroir » les fait repasser en sens inverse. */
export const cardRow = (row: number, n: number, miroir: boolean) => { if (!miroir) return row % n; const p = 2 * n - 2; const k = row % p; return k < n ? k : p - k; };

/* ===== Braille ===== */
const DECADE: Record<string, number[]> = { a: [1], b: [1, 2], c: [1, 4], d: [1, 4, 5], e: [1, 5], f: [1, 2, 4], g: [1, 2, 4, 5], h: [1, 2, 5], i: [2, 4], j: [2, 4, 5] };
/** k à t : première série + point 3. u v x y z : + points 3 et 6. Le w, absent de l'alphabet d'origine, vient de j + point 6. */
export function braille(ch: string): number[] {
  if (DECADE[ch]) return DECADE[ch];
  const a = 'abcdefghij', k = 'klmnopqrst'.indexOf(ch), u = 'uvxyz'.indexOf(ch);
  if (k >= 0) return [...DECADE[a[k]], 3].sort((x, y) => x - y);
  if (u >= 0) return [...DECADE[a[u]], 3, 6].sort((x, y) => x - y);
  if (ch === 'w') return [2, 4, 5, 6];
  return [];
}
export const sameSet = (a: number[], b: number[]) => a.length === b.length && a.every((x) => b.includes(x));

/* ===== Jardin créole ===== */
export type Creole = '' | 'bananier' | 'tuteur' | 'igname' | 'manioc' | 'dachine' | 'gingembre' | 'giraumon' | 'piment';
export const CREOLE: Record<Exclude<Creole, ''>, { nom: string; besoin: 'soleil' | 'ombre' | 'support' | 'libre'; note: string }> = {
  bananier: { nom: 'Bananier', besoin: 'libre', note: 'Grand : il ombrage ses voisins.' },
  tuteur: { nom: 'Arbuste tuteur', besoin: 'libre', note: 'Il soutient les lianes.' },
  igname: { nom: 'Igname', besoin: 'support', note: 'Liane : à côté d’un tuteur.' },
  manioc: { nom: 'Manioc', besoin: 'soleil', note: 'Il aime le plein soleil.' },
  dachine: { nom: 'Dachine', besoin: 'ombre', note: 'Elle apprécie l’ombre légère.' },
  gingembre: { nom: 'Gingembre', besoin: 'ombre', note: 'Il apprécie l’ombre légère.' },
  giraumon: { nom: 'Giraumon', besoin: 'soleil', note: 'Il court au sol, au soleil.' },
  piment: { nom: 'Piment', besoin: 'soleil', note: 'Il aime le soleil.' },
};
export interface CreoleCfg { rows: number; cols: number; lot: Partial<Record<Exclude<Creole, ''>, number>>; sol: Creole[] }
export function creoleUnhappy(c: CreoleCfg, g: Creole[]): { i: number; why: string }[] {
  const near = (i: number, p: Creole) => { const r = Math.floor(i / c.cols), k = i % c.cols; return ([[r - 1, k], [r + 1, k], [r, k - 1], [r, k + 1]] as const).some(([a, b]) => a >= 0 && b >= 0 && a < c.rows && b < c.cols && g[a * c.cols + b] === p); };
  const out: { i: number; why: string }[] = [];
  g.forEach((p, i) => {
    if (!p) return; const b = CREOLE[p].besoin, shade = near(i, 'bananier');
    if (b === 'soleil' && shade) out.push({ i, why: `${CREOLE[p].nom} : trop d’ombre à côté du bananier.` });
    if (b === 'ombre' && !shade) out.push({ i, why: `${CREOLE[p].nom} : trop de soleil, un bananier voisin l’abriterait.` });
    if (b === 'support' && !near(i, 'tuteur')) out.push({ i, why: `${CREOLE[p].nom} : cette liane cherche un tuteur voisin.` });
  });
  return out;
}

/* ===== Robot ===== */
export type Cmd = 'A' | 'G' | 'D' | 'L'; // avancer, gauche, droite, lampe
export interface RobotCfg { map: string[]; start: { r: number; c: number; d: number }; max: number; boucle: boolean; sol: Cmd[]; solRep: number }
const DIR = [[-1, 0], [0, 1], [1, 0], [0, -1]];
export function robotRun(c: RobotCfg, prog: Cmd[], rep: number) {
  let { r, c: k, d } = c.start; const lit = new Set<string>(); const steps = [{ r, c: k, d, lit: [] as string[], i: -1, bump: false }];
  const lamps = c.map.flatMap((row, y) => [...row].flatMap((ch, x) => (ch === 'o' ? [`${y},${x}`] : [])));
  for (let n = 0; n < rep; n++) for (let i = 0; i < prog.length; i++) {
    const m = prog[i]; let bump = false;
    if (m === 'G') d = (d + 3) % 4; if (m === 'D') d = (d + 1) % 4;
    if (m === 'A') { const nr = r + DIR[d][0], nc = k + DIR[d][1]; if (c.map[nr]?.[nc] && c.map[nr][nc] !== '#') { r = nr; k = nc; } else bump = true; }
    if (m === 'L' && c.map[r][k] === 'o') lit.add(`${r},${k}`);
    steps.push({ r, c: k, d, lit: [...lit], i, bump });
  }
  return { steps, done: lamps.every((l) => lit.has(l)), left: lamps.length - lit.size };
}

/* ===== Laboratoires ===== */
export type LabState = Record<string, number>;
/** Poussée d'Archimède d'un ballon d'air chaud (air extérieur à 15 °C). Résultat en kg soulevés, enveloppe et nacelle comprises. */
export function balloon(s: LabState) {
  const T0 = 288; const lift = 1.22 * s.volume * (1 - T0 / (273 + s.temp)); const poids = 250 + s.charge;
  return { lift: Math.round(lift), poids, vole: lift > poids };
}
/** Goethite → hématite : la teinte change à partir d'environ 250 °C. */
export const ochre = (s: LabState): number => (s.pigment === 1 ? 1 : s.pigment === 2 ? -1 : s.temp < 250 ? 0 : s.temp < 450 ? (s.duree ? 0.75 : 0.45) : 1);
/** Sténopé : flou géométrique et luminosité relatifs. */
export const pinhole = (s: LabState) => ({ flou: s.trou * (s.dist ? 1.35 : 1), lum: (s.trou * s.trou) / (s.dist ? 9 : 4), taille: s.dist ? 1.4 : 0.9 });
