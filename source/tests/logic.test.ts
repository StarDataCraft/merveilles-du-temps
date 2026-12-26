import { describe, expect, it } from 'vitest';
import * as L from '../src/mechanics/logic';
import { wishOk, type CommissionCfg } from '../src/mechanics/commission';
import { LEVELS } from '../src/content/levels';
import { MODES } from '../src/core/types';

const each = (m: string, f: (c: any, nom: string) => void) => LEVELS.filter((l) => l.mecanique === m).forEach((l) => MODES.forEach((o) => f(l.cfg[o.id], `${l.id} / ${o.id}`)));

describe('chaque niveau possède une solution, et ne commence pas résolu', () => {
  it('rosace : anneaux complets, manques déductibles, palette suffisante', () => each('rosace', (c, n) => {
    c.rings.forEach((r: string[], k: number) => { expect(c.n % r.length, n).toBe(0); for (let q = 0; q < r.length; q++) { const vus = Array.from({ length: c.n / r.length }, (_, j) => q + j * r.length).filter((i) => !c.gaps.some((g: number[]) => g[0] === k && g[1] === i)); expect(vus.length, `${n} anneau ${k} position ${q}`).toBeGreaterThan(0); } });
    Object.values(L.rosaceTargets(c)).forEach((x) => expect(c.palette, n).toContain(x));
  }));
  it('mosaïque : chaque manque a une jumelle visible', () => each('mosaique', (c, n) => {
    const s = c.quarter.length * 2 - 2, G = new Set(c.gaps.map((g: number[]) => g.join('-')));
    c.quarter.forEach((r: string) => expect(r.length, n).toBe(c.quarter.length));
    c.gaps.forEach(([r, k]: number[]) => { const j = [[r, s - k], [s - r, k], [s - r, s - k]].filter(([a, b]) => !(a === r && b === k)); expect(j.length === 0 || j.some((x) => !G.has(x.join('-'))) || (r === s / 2 && k === s / 2), `${n} ${r}-${k}`).toBe(true); });
    Object.values(L.mosaicTargets(c)).forEach((x) => expect(c.palette, n).toContain(x));
  }));
  it('aqueduc', () => each('aqueduc', (c, n) => { const s = L.solveAqueduc(c)!; expect(s, n).toBeTruthy(); expect(L.flow(c, s).ok, n).toBe(true); expect(L.flow(c, c.init).ok, n).toBe(false); expect(c.ground.length, n).toBe(c.n + 2); }));
  it('voûtes', () => each('voutes', (c, n) => { expect(L.nefCheck(c, c.sol), n).toBe(''); expect(L.nefCheck(c, c.init), n).not.toBe(''); }));
  it('ordre', () => each('ordre', (c, n) => { expect(L.orderCheck(c, c.items), n).toBe(''); expect(L.orderCheck(c, c.start), n).not.toBe(''); expect([...c.start].sort(), n).toEqual([...c.items].sort()); }));
  it('le petit cinéma accepte plusieurs fins', () => { const c = LEVELS.find((l) => l.id === 'cinema')!.cfg.approfondie; const a = [...c.items]; [a[4], a[5]] = [a[5], a[4]]; expect(L.orderCheck(c, a)).toBe(''); });
  it('engrenages', () => each('engrenages', (c, n) => { expect(L.gearCheck(c, c.sol), n).toBe(''); expect(L.gearCheck(c, c.init), n).not.toBe(''); expect(c.sol.length).toBeLessThanOrEqual(c.max); }));
  it('jardin', () => each('jardin', (c, n) => { expect(L.gardenCheck(c, c.sol), n).toBe(''); expect(c.sol.length, n).toBe(c.rows); }));
  it('place : la solution est atteignable avec les boutons', () => each('place', (c, n) => c.figs.forEach((_: any, i: number) => { let ok = false; for (let h = c.init[i] % 6; h < 200; h += 6) ok ||= L.perspOk(c, i, h); expect(ok, `${n} ${i}`).toBe(true); expect(L.perspOk(c, i, c.init[i]), n).toBe(false); })));
  it('pascaline', () => each('pascaline', (c, n) => { let d = L.digits(c.de, c.len); L.pascMoves(c.de, c.vers, c.len).forEach((k, w) => { for (let i = 0; i < k; i++) d = L.pasc(d, w); }); expect(d, n).toEqual(L.digits(c.vers, c.len)); }));
  it('triangulation : une seule position possible', () => each('cassini', (c, n) => { const a = L.bearing(c.A, c.cible), b = L.bearing(c.B, c.cible); c.autres.forEach((p: any) => expect(Math.max(L.angDiff(L.bearing(c.A, p), a), L.angDiff(L.bearing(c.B, p), b)), n).toBeGreaterThan(2 * c.tol + 3)); [a, b].forEach((x) => { let ok = false; for (let t = 0; t < 360; t += c.pas) ok ||= L.angDiff(t, Math.round(x)) <= c.tol; expect(ok, n + ' visée').toBe(true); }); }));
  it('jardin créole : le lot correspond à la solution, sans plante mal placée', () => each('creole', (c, n) => { expect(c.sol.length, n).toBe(c.rows * c.cols); expect(L.creoleUnhappy(c, c.sol), n).toEqual([]); Object.entries(c.lot).forEach(([p, k]) => expect(c.sol.filter((x: string) => x === p).length, `${n} ${p}`).toBe(k)); }));
  it('robot', () => each('robot', (c, n) => { expect(L.robotRun(c, c.sol, c.solRep).done, n).toBe(true); expect(c.sol.length, n).toBeLessThanOrEqual(c.max); }));
  it('points : départ différent de la cible', () => each('points', (c, n) => { const P: any = { jaune: '#f4d01f', bleu: '#2050c8', rouge: '#d8232a', vert: '#1f9a4c', blanc: '#f6f4ee', violet: '#7a2fa0' }; const t = L.optical(P[c.cible[0]], P[c.cible[1]], c.cible[2]); expect(L.colorDist(t, L.optical(P[c.choix[0]], P[c.choix[1]], 2)), n).toBeGreaterThan(c.tol); expect(c.choix).toEqual(expect.arrayContaining([c.cible[0], c.cible[1]])); }));
  it('commandes : solution valable, départ à revoir', () => each('commission', (c: CommissionCfg, n) => { expect(c.wishes.every((w) => wishOk(w, c.sol)), n).toBe(true); expect(c.wishes.every((w) => wishOk(w, c.init)), n).toBe(false); c.slots.forEach((s) => { expect(s.opts.map((o) => o.v), n).toContain(c.sol[s.id]); }); }));
  it('laboratoires : une bonne conclusion, des démonstrations suffisantes', () => each('labo', (c, n) => { expect(c.reponses.filter((r: any) => r.ok).length, n).toBe(1); expect(c.demo.length, n).toBeGreaterThanOrEqual(c.min); c.reponses.filter((r: any) => !r.ok).forEach((r: any) => expect(r.why, n).toBeTruthy()); }));
  it('fable : chaque mot manquant a sa place dans le vers', () => each('fable', (c, n) => c.trous.forEach((t: any) => expect(c.lignes[t.l], n).toContain('___'))));
  it('dialogues : tous les chemins mènent à une fin', () => each('dialogue', (c, n) => { const go = (id: string, d = 0): void => { expect(d, n).toBeLessThan(10); const x = c.noeuds[id]; expect(x, `${n} ${id}`).toBeTruthy(); x.choix?.forEach((q: any) => go(q.to, d + 1)); }; go(c.debut); }));
});
describe('règles', () => {
  it('braille : alphabet sans doublon', () => { const a = [...'abcdefghijklmnopqrstuvwxyz'].map((c) => L.braille(c).join('')); expect(new Set(a).size).toBe(26); expect(L.braille('l')).toEqual([1, 2, 3]); expect(L.braille('u')).toEqual([1, 3, 6]); expect(L.braille('w')).toEqual([2, 4, 5, 6]); });
  it('pascaline : la retenue traverse plusieurs roues', () => { expect(L.pasc([9, 9, 1], 0)).toEqual([0, 0, 2]); expect(L.pasc([9, 9, 9], 0)).toEqual([0, 0, 0]); });
  it('ballon : l’air chaud porte, la fumée ne change rien', () => { expect(L.balloon({ temp: 20, volume: 1400, charge: 0 }).vole).toBe(false); expect(L.balloon({ temp: 100, volume: 1400, charge: 60 }).vole).toBe(true); expect(L.balloon({ temp: 100, volume: 1400, charge: 60, fumee: 1 })).toEqual(L.balloon({ temp: 100, volume: 1400, charge: 60, fumee: 0 })); });
  it('ocre : sous 250 °C, rien ne change', () => { expect(L.ochre({ temp: 150, duree: 1 })).toBe(0); expect(L.ochre({ temp: 600, duree: 0 })).toBe(1); });
  it('jaune et bleu, de loin, ne donnent pas du vert vif', () => { const [r, g, b] = L.rgb(L.optical('#f4d01f', '#2050c8', 2)); expect(Math.max(r, g, b) - Math.min(r, g, b)).toBeLessThan(45); });
  it('cartes Jacquard en miroir', () => expect([0, 1, 2, 3, 4, 5].map((r) => L.cardRow(r, 3, true))).toEqual([0, 1, 2, 1, 0, 1]));
  it('jardin : un bosquet cache un bassin', () => { const c: any = { rows: 2, cols: 3, varietes: 1, bassins: 1, paliers: false }; expect(L.gardenCheck(c, [['bosquet', 'allee', 'bosquet'], ['bassin', 'allee', 'bassin']])).toContain('bosquet cache'); });
});
