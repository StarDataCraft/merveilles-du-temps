/**
 * SaveAndRestore. Progrès et réglages : localStorage. Souvenirs (sons, photos, textes) : IndexedDB.
 * Tout reste sur l'appareil. Si le stockage est refusé, le jeu fonctionne en mémoire et le signale.
 */
import type { Creation, Expo } from './types';
import type { ActivityTrace } from './engines';

export interface Settings { taille: number; contraste: boolean; calme: boolean; theme: 'auto' | 'clair' | 'sombre'; vitesse: number; voix: string; sons: boolean; sud: boolean }
export interface Progress {
  v: 1;
  faits: Record<string, string>; // niveau -> date
  vus: Record<string, string>; // niveaux passés, à retrouver
  traces: Record<string, ActivityTrace>;
  creations: Creation[];
  expos: Expo[];
  pensees: Record<string, string>;
  salle: number;
  reglages: Settings;
}
export const defaults = (): Progress => ({
  v: 1, faits: {}, vus: {}, traces: {}, creations: [], expos: [], pensees: {}, salle: 1,
  reglages: { taille: 22, contraste: false, calme: false, theme: 'auto', vitesse: 0.9, voix: '', sons: true, sud: false },
});

const KEY = 'merveilles-du-temps.v1';
export let storageOk = true;

/** Fusionne une sauvegarde, même ancienne ou incomplète, avec les valeurs par défaut. */
export function normalize(raw: any): Progress {
  const d = defaults();
  if (!raw || typeof raw !== 'object') return d;
  const obj = (x: any, f: any) => (x && typeof x === 'object' && !Array.isArray(x) ? x : f);
  const arr = (x: any) => (Array.isArray(x) ? x : []);
  return {
    ...d, faits: obj(raw.faits, {}), vus: obj(raw.vus, {}), traces: obj(raw.traces, {}), pensees: obj(raw.pensees, {}),
    creations: arr(raw.creations).filter((c: any) => c && c.id && c.levelId), expos: arr(raw.expos).filter((c: any) => c && c.id && Array.isArray(c.pieces)),
    salle: raw.salle >= 1 && raw.salle <= 10 ? raw.salle : 1, reglages: { ...d.reglages, ...obj(raw.reglages, {}) },
  };
}
export function loadProgress(): Progress {
  try { return normalize(JSON.parse(localStorage.getItem(KEY) || 'null')); } catch { storageOk = false; return defaults(); }
}
export function saveProgress(p: Progress): boolean {
  try { localStorage.setItem(KEY, JSON.stringify(p)); storageOk = true; } catch { storageOk = false; }
  return storageOk;
}

/* ---------- Souvenirs ---------- */
export interface Memory {
  id: string; titre: string; texte: string; lieu: string; quand: string; qui: string; scene: string; question: string;
  cree: string; audio?: Blob; audioNom?: string; photo?: Blob; dessin?: Blob;
}
const mem = new Map<string, Memory>();
export let memoriesPersistent = true;
let dbp: Promise<IDBDatabase | null> | null = null;
function open(): Promise<IDBDatabase | null> {
  return (dbp ??= new Promise((res) => {
    const fail = () => { memoriesPersistent = false; res(null); };
    try {
      const r = indexedDB.open('merveilles-du-temps', 1);
      r.onupgradeneeded = () => r.result.createObjectStore('souvenirs', { keyPath: 'id' });
      r.onsuccess = () => res(r.result);
      r.onerror = fail; r.onblocked = fail;
      setTimeout(() => { if (r.readyState === 'pending') fail(); }, 4000);
    } catch { fail(); }
  }));
}
async function tx<T>(mode: IDBTransactionMode, f: (s: IDBObjectStore) => IDBRequest<T>): Promise<T | null> {
  const db = await open(); if (!db) return null;
  return new Promise((res, rej) => {
    const t = db.transaction('souvenirs', mode); const r = f(t.objectStore('souvenirs'));
    t.oncomplete = () => res(r.result); t.onerror = () => rej(t.error); t.onabort = () => rej(t.error);
  });
}
/** Certains navigateurs refusent les Blob dans IndexedDB : on enregistre donc des ArrayBuffer. */
type Packed = { buf: ArrayBuffer; type: string };
const pack = async (b?: Blob): Promise<Packed | undefined> => (b ? { buf: await b.arrayBuffer(), type: b.type } : undefined);
const unpack = (p?: Packed): Blob | undefined => (p ? new Blob([p.buf], { type: p.type }) : undefined);
export async function putMemory(m: Memory) {
  const rec = { ...m, audio: await pack(m.audio), photo: await pack(m.photo), dessin: await pack(m.dessin) };
  const db = await open();
  if (!db) { mem.set(m.id, m); return; }
  await tx('readwrite', (s) => s.put(rec));
}
export async function allMemories(): Promise<Memory[]> {
  const rows = (await tx<any[]>('readonly', (s) => s.getAll())) ?? [];
  const list: Memory[] = rows.map((r) => ({ ...r, audio: unpack(r.audio), photo: unpack(r.photo), dessin: unpack(r.dessin) }));
  return [...list, ...mem.values()].sort((a, b) => (a.cree < b.cree ? 1 : -1));
}
export async function deleteMemory(id: string) { mem.delete(id); await tx('readwrite', (s) => s.delete(id)); }

/* ---------- Exportation et restauration ---------- */
export async function blobToData(b: Blob): Promise<string> {
  const u = new Uint8Array(await b.arrayBuffer()); let s = '';
  for (let i = 0; i < u.length; i += 0x8000) s += String.fromCharCode(...u.subarray(i, i + 0x8000));
  return `data:${b.type || 'application/octet-stream'};base64,${btoa(s)}`;
}
export function dataToBlob(d: string): Blob | undefined {
  const m = /^data:([^,]*?);base64,(.*)$/s.exec(d || ''); if (!m) return undefined;
  const bin = atob(m[2]); const u = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) u[i] = bin.charCodeAt(i);
  return new Blob([u], { type: m[1] });
}
export async function exportAll(p: Progress): Promise<string> {
  const ms = await allMemories();
  const souvenirs = await Promise.all(ms.map(async (m) => ({
    ...m, audio: m.audio && (await blobToData(m.audio)), photo: m.photo && (await blobToData(m.photo)), dessin: m.dessin && (await blobToData(m.dessin)),
  })));
  return JSON.stringify({ format: 'merveilles-du-temps', version: 1, exporte: new Date().toISOString(), progres: p, souvenirs });
}
export async function importAll(text: string): Promise<{ progres: Progress; souvenirs: number }> {
  const d = JSON.parse(text);
  if (d?.format !== 'merveilles-du-temps') throw new Error('format');
  let n = 0;
  for (const s of Array.isArray(d.souvenirs) ? d.souvenirs : []) {
    if (!s?.id) continue;
    const str = (x: any) => (typeof x === 'string' ? x : '');
    await putMemory({
      id: String(s.id), titre: str(s.titre), texte: str(s.texte), lieu: str(s.lieu), quand: str(s.quand), qui: str(s.qui), scene: str(s.scene), question: str(s.question),
      cree: str(s.cree) || new Date().toISOString(), audioNom: str(s.audioNom) || undefined, audio: dataToBlob(str(s.audio)), photo: dataToBlob(str(s.photo)), dessin: dataToBlob(str(s.dessin)),
    });
    n++;
  }
  return { progres: normalize(d.progres), souvenirs: n };
}
const esc = (s: string) => s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!);
/** Un album lisible par tous, dans n'importe quel navigateur, sans le jeu. */
export async function exportAlbum(): Promise<string> {
  const ms = (await allMemories()).reverse();
  const parts = await Promise.all(ms.map(async (m) => `<article><h2>${esc(m.titre || 'Souvenir')}</h2><p class="m">${esc([m.qui, m.quand, m.lieu].filter(Boolean).join(' · '))}</p>${m.question ? `<p><i>${esc(m.question)}</i></p>` : ''}<p>${esc(m.texte).replace(/\n/g, '<br>')}</p>${m.photo ? `<img alt="" src="${await blobToData(m.photo)}">` : ''}${m.dessin ? `<img alt="" src="${await blobToData(m.dessin)}">` : ''}${m.audio ? `<audio controls src="${await blobToData(m.audio)}"></audio>` : ''}</article>`));
  return `<!DOCTYPE html><html lang="fr"><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>Le Musée de ma vie</title><style>body{font:20px/1.6 Georgia,serif;max-width:42rem;margin:auto;padding:24px;color:#201a2b}img{max-width:100%}audio{width:100%}article{border-top:2px solid;padding:24px 0}.m{color:#555}</style><h1>Le Musée de ma vie</h1>${parts.join('')}</html>`;
}

/* ---------- Téléchargement ---------- */
export async function saveFile(filename: string, data: string, type: string): Promise<'ok' | 'refus' | 'indisponible'> {
  const blob = new Blob([data], { type });
  const c = (window as any).claude;
  if (c?.use) {
    try {
      const d = await Promise.race([c.use('downloads'), new Promise((r) => setTimeout(() => r(null), 8000))]);
      if (!d) return 'indisponible';
      await d.save({ filename, data: blob }); return 'ok';
    } catch { return 'refus'; }
  }
  try {
    const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = filename; document.body.append(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 60000); return 'ok';
  } catch { return 'indisponible'; }
}
