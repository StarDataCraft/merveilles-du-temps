/**
 * Moteurs purs (sans interface) : aide progressive, difficulté adaptative, activités, saisons.
 * Ils sont couverts par les tests automatisés.
 */
import type { Mode } from './types';

/* ---------- ProgressiveHintEngine ---------- */
export const HINT_NAMES = ['', 'Orientation douce', 'Indice ciblé', 'Assistance visuelle', 'Démonstration partielle', 'Découverte accompagnée'] as const;
export interface HintState { level: number; misses: number; offered: number }
export const newHints = (): HintState => ({ level: 0, misses: 0, offered: 0 });
export const askHint = (h: HintState): HintState => ({ ...h, level: Math.min(5, h.level + 1), offered: h.misses });
export const recordMiss = (h: HintState): HintState => ({ ...h, misses: h.misses + 1 });
/** Une aide est proposée (jamais imposée) après deux essais depuis la dernière proposition. */
export const shouldOffer = (h: HintState): boolean => h.level < 5 && h.misses - h.offered >= 2;
export const declineHint = (h: HintState): HintState => ({ ...h, offered: h.misses });

/* ---------- AdaptiveDifficultyEngine ---------- */
/** Une trace par type d'activité. Sert seulement à proposer une autre version ; n'est jamais montrée comme une mesure. */
export interface ActivityTrace { mode: Mode; aise: number; peine: number }
export const newTrace = (mode: Mode = 'exploration'): ActivityTrace => ({ mode, aise: 0, peine: 0 });
const ORDER: Mode[] = ['promenade', 'exploration', 'approfondie'];
export function afterLevel(t: ActivityTrace, r: { hints: number; misses: number }): ActivityTrace {
  if (r.hints >= 4 || r.misses >= 4) return { ...t, peine: t.peine + 1, aise: 0 };
  if (r.hints <= 1 && r.misses <= 1) return { ...t, aise: t.aise + 1, peine: 0 };
  return { ...t, aise: 0, peine: 0 };
}
export function suggestMode(t: ActivityTrace): Mode | null {
  const i = ORDER.indexOf(t.mode);
  if (t.peine >= 1 && i > 0) return ORDER[i - 1];
  if (t.aise >= 2 && i < 2) return ORDER[i + 1];
  return null;
}
export const setMode = (_: ActivityTrace, mode: Mode): ActivityTrace => ({ mode, aise: 0, peine: 0 });

/* ---------- Saisons ---------- */
export type SeasonId = 'printemps' | 'ete' | 'automne' | 'hiver';
export function seasonOf(d: Date, hemisphereSud = false): SeasonId {
  const k = (d.getMonth() + 1) * 100 + d.getDate();
  const s: SeasonId = k >= 320 && k < 621 ? 'printemps' : k >= 621 && k < 922 ? 'ete' : k >= 922 && k < 1221 ? 'automne' : 'hiver';
  if (!hemisphereSud) return s;
  return ({ printemps: 'automne', ete: 'hiver', automne: 'printemps', hiver: 'ete' } as const)[s];
}
export const dayIndex = (d: Date): number => Math.floor(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 864e5);

/* ---------- Utilitaires ---------- */
export function shuffled<T>(a: readonly T[], seed: number): T[] {
  const r = a.slice(); let s = seed || 1;
  for (let i = r.length - 1; i > 0; i--) { s = (s * 16807) % 2147483647; const j = s % (i + 1); [r[i], r[j]] = [r[j], r[i]]; }
  return r;
}
export const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
