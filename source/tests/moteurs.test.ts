import 'fake-indexeddb/auto';
import { beforeAll, describe, expect, it } from 'vitest';
import { afterLevel, askHint, declineHint, newHints, newTrace, recordMiss, seasonOf, setMode, shouldOffer, shuffled, suggestMode } from '../src/core/engines';
import { chunks, sortVoices } from '../src/core/narration';
import { LEVELS, PREVUS } from '../src/content/levels';
import { SOURCES } from '../src/content/sources';
import { STYLES } from '../src/content/styles';
import { METROPOLE, OUTREMER } from '../src/content/regions';
import { MAP_PATHS } from '../src/content/mapPaths';
import { EPOQUES } from '../src/content/epoques';
import { SAISONS, SCENES } from '../src/content/vie';
import { MECHANICS } from '../src/mechanics';
import { CLASSES } from '../src/content/styles';

const store: Record<string, string> = {};
beforeAll(() => { (globalThis as any).localStorage = { getItem: (k: string) => store[k] ?? null, setItem: (k: string, v: string) => { store[k] = v; } }; });

describe('aide progressive', () => {
  it('compte cinq niveaux, pas davantage', () => { let h = newHints(); for (let i = 0; i < 9; i++) h = askHint(h); expect(h.level).toBe(5); });
  it('propose une aide après deux essais, sans insister', () => { let h = recordMiss(newHints()); expect(shouldOffer(h)).toBe(false); h = recordMiss(h); expect(shouldOffer(h)).toBe(true); h = declineHint(h); expect(shouldOffer(h)).toBe(false); h = recordMiss(recordMiss(h)); expect(shouldOffer(h)).toBe(true); });
});
describe('difficulté adaptative', () => {
  it('suggère, sans jamais changer seule', () => { let t = setMode(newTrace(), 'exploration'); t = afterLevel(t, { hints: 5, misses: 0 }); expect(suggestMode(t)).toBe('promenade'); expect(t.mode).toBe('exploration'); });
  it('propose d’approfondir après deux visites aisées', () => { let t = newTrace(); t = afterLevel(t, { hints: 0, misses: 0 }); expect(suggestMode(t)).toBeNull(); t = afterLevel(t, { hints: 1, misses: 1 }); expect(suggestMode(t)).toBe('approfondie'); });
});
describe('saisons', () => { it('suit le calendrier et l’hémisphère', () => { expect(seasonOf(new Date(2026, 11, 26))).toBe('hiver'); expect(seasonOf(new Date(2026, 11, 26), true)).toBe('ete'); expect(seasonOf(new Date(2026, 3, 2))).toBe('printemps'); }); });
describe('narration', () => { it('préfère une voix de France, sans fantaisie', () => { const v = (name: string, lang: string) => ({ name, lang }); expect(sortVoices([v('Amélie', 'fr-CA'), v('Eddy', 'fr-FR'), v('Daniel', 'en-GB'), v('Thomas', 'fr-FR')]).map((x) => x.name)).toEqual(['Thomas', 'Amélie', 'Eddy']); }); it('découpe sans perdre de texte', () => { const t = LEVELS.map((l) => l.recit).join(' '); const c = chunks(t); expect(Math.max(...c.map((x) => x.length))).toBeLessThanOrEqual(181); expect(c.join('').replace(/\s/g, '')).toBe(t.replace(/\s/g, '')); }); });
describe('contenus', () => {
  it('au moins 24 niveaux, complets', () => {
    expect(LEVELS.length).toBeGreaterThanOrEqual(24); expect(new Set(LEVELS.map((l) => l.id)).size).toBe(LEVELS.length); expect(new Set(LEVELS.map((l) => l.mecanique)).size).toBeGreaterThanOrEqual(8);
    const ids = new Set(STYLES.map((s) => s.id)), reg = new Set([...METROPOLE, ...OUTREMER].map((r) => r.code));
    for (const l of LEVELS) { expect(MECHANICS[l.mecanique], l.id).toBeTruthy(); expect(l.indices.length).toBe(5); l.indices.forEach((i) => expect(i.length, l.id).toBeGreaterThan(20)); expect(l.decouverte.some((d) => d.n === 'fait'), l.id).toBe(true); expect(l.sources.length, l.id).toBeGreaterThan(0); l.sources.forEach((s) => expect(SOURCES[s], s).toBeTruthy()); l.styles.forEach((s) => expect(ids.has(s), `${l.id} ${s}`).toBe(true)); if (l.region) expect(reg.has(l.region), l.id).toBe(true); expect(Object.keys(l.cfg).sort()).toEqual(['approfondie', 'exploration', 'promenade']); }
  });
  it('registre : quinze métadonnées par fiche, dix familles couvertes', () => { for (const s of STYLES) { expect(Object.keys(s).length, s.id).toBe(15); Object.entries(s).forEach(([k, v]) => expect(v.length, `${s.id}.${k}`).toBeGreaterThan(0)); s.sources.forEach((x) => expect(SOURCES[x], x).toBeTruthy()); } expect(new Set(STYLES.map((s) => s.classe)).size).toBe(Object.keys(CLASSES).length); });
  it('dix salles habitées, toutes les régions dessinées', () => { EPOQUES.forEach((e) => expect(LEVELS.some((l) => l.epoque === e.n), e.nom).toBe(true)); METROPOLE.forEach((r) => expect(MAP_PATHS[r.code], r.nom).toBeTruthy()); expect(METROPOLE.length).toBe(13); });
  it('scènes et saisons', () => { expect(SCENES.length).toBeGreaterThanOrEqual(6); Object.values(SAISONS).forEach((s) => s.niveaux.forEach((n) => expect(LEVELS.some((l) => l.id === n), n).toBe(true))); expect(PREVUS.length).toBeGreaterThan(0); });
  it('aucune formulation médicale ou dévalorisante', () => { const t = JSON.stringify(LEVELS) + JSON.stringify(SCENES) + JSON.stringify(SAISONS); expect(t).not.toMatch(/alzheimer|démence|diagnosti|âge cognitif|votre score|échec|\bfaux\b|perdu !/i); });
  it('mélange stable', () => { expect(shuffled([1, 2, 3, 4], 5)).toEqual(shuffled([1, 2, 3, 4], 5)); expect(shuffled([1, 2, 3, 4], 5).sort()).toEqual([1, 2, 3, 4]); });
});
describe('sauvegarde', () => {
  it('récupère une sauvegarde ancienne ou abîmée', async () => { const { normalize } = await import('../src/core/save'); expect(normalize(null).salle).toBe(1); expect(normalize({ salle: 99, creations: 'x', reglages: { taille: 30 } })).toMatchObject({ salle: 1, creations: [], reglages: { taille: 30, sons: true } }); });
  it('exporte puis restaure les souvenirs à l’identique, son compris', async () => {
    const s = await import('../src/core/save'); const audio = new Blob([new Uint8Array([1, 2, 3, 250])], { type: 'audio/webm' });
    await s.putMemory({ id: 'a', titre: 'Été', texte: 'Mots <tels> quels', lieu: '', quand: 'vers 1960', qui: 'Jeanne', scene: '', question: '', cree: '2026-01-01', audio });
    const x = await s.exportAll({ ...s.defaults(), salle: 4 }); await s.deleteMemory('a'); expect(await s.allMemories()).toHaveLength(0);
    const r = await s.importAll(x); expect(r.progres.salle).toBe(4); const [m] = await s.allMemories(); expect(m.texte).toBe('Mots <tels> quels'); expect([...new Uint8Array(await m.audio!.arrayBuffer())]).toEqual([1, 2, 3, 250]); expect(m.audio!.type).toBe('audio/webm');
    expect(await s.exportAlbum()).toContain('Mots &lt;tels&gt; quels');
  });
  it('refuse un fichier étranger', async () => { const s = await import('../src/core/save'); await expect(s.importAll('{"a":1}')).rejects.toThrow(); });
});
