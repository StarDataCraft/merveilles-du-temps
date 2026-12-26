import { useEffect, useMemo, useRef, useState } from 'react';
import { useStore } from '../core/store';
import { uid } from '../core/engines';
import { Confirm, Listen, Top } from '../core/ui';
import { ENSEMBLE, SCENES } from '../content/vie';
import { allMemories, deleteMemory, exportAlbum, exportAll, memoriesPersistent, putMemory, saveFile, type Memory } from '../core/save';
import { SceneArt } from '../art/scenes';
import { Lien } from './visite';

const useUrl = (b?: Blob) => { const u = useMemo(() => (b ? URL.createObjectURL(b) : ''), [b]); useEffect(() => () => { if (u) URL.revokeObjectURL(u); }, [u]); return u; };
export function Media({ m }: { m: Memory }) {
  const a = useUrl(m.audio), f = useUrl(m.photo), d = useUrl(m.dessin);
  return <div className="media">{f && <img src={f} alt={m.titre ? `Photographie : ${m.titre}` : 'Photographie'} />}{d && <img className="dessin" src={d} alt="Dessin" />}{a && <audio controls src={a} />}{!f && !d && m.texte && <blockquote className="ecrit">{m.texte.length > 240 ? m.texte.slice(0, 240) + '…' : m.texte}</blockquote>}</div>;
}
export async function sauver(p: any, album: boolean) {
  const d = new Date().toISOString().slice(0, 10); const r = album ? await saveFile(`musee-de-ma-vie-${d}.html`, await exportAlbum(), 'text/html') : await saveFile(`merveilles-sauvegarde-${d}.json`, await exportAll(p), 'application/json');
  return r === 'ok' ? 'Le fichier est prêt.' : r === 'refus' ? 'L’enregistrement a été annulé. Vos données restent sur cet appareil.' : 'Le téléchargement n’est pas possible ici. Ouvrez le jeu dans un navigateur pour enregistrer le fichier.';
}
export function Vie() {
  const { p, go } = useStore(); const [ms, setMs] = useState<Memory[] | null>(null); const [msg, setMsg] = useState(''); useEffect(() => { allMemories().then(setMs).catch(() => setMs([])); }, []);
  return <><Top titre="Le Musée de ma vie" sous="Chaque vie fait partie de l’histoire." /><div className="page large">
    <p className="recit">Regardez, racontez, écrivez, dessinez, ou passez simplement votre chemin. Il n’y a rien à réussir, et rien à se rappeler.</p>
    <div className="col"><button className="btn main gros" onClick={() => go('souvenir')}>Raconter un souvenir</button><button className="btn" onClick={() => go('ensemble')}>Raconter à deux générations</button></div>
    <h2>Scènes de la vie quotidienne</h2><div className="scenes">{SCENES.map((s) => <button key={s.id} onClick={() => go('scene-' + s.id)}><SceneArt id={s.id} /><b>{s.nom}</b></button>)}</div>
    <h2>Mes souvenirs</h2>{ms?.length ? <div className="portes">{ms.map((m) => <Lien key={m.id} to={'memoire-' + m.id} t={m.titre || 'Souvenir sans titre'} s={[m.qui, m.quand, m.lieu].filter(Boolean).join(', ') || new Date(m.cree).toLocaleDateString('fr-FR')} />)}</div> : <p>Aucun souvenir n’est encore gardé.</p>}
    <p className="note">Vos souvenirs restent sur cet appareil. Ils ne sont envoyés à personne. {memoriesPersistent ? 'Si vous effacez les données du navigateur, ils seraient perdus : pensez à en enregistrer une copie.' : 'Cet appareil refuse le stockage : enregistrez une copie avant de fermer.'}</p>
    <div className="col"><button className="btn" disabled={!ms?.length} onClick={async () => setMsg(await sauver(p, true))}>Enregistrer mon album à lire</button><button className="btn" onClick={async () => setMsg(await sauver(p, false))}>Enregistrer une copie complète</button></div>{msg && <p className="note" role="status">{msg}</p>}</div></>;
}
export function ScenePage({ id }: { id: string }) {
  const s = SCENES.find((x) => x.id === id)!; const { go } = useStore(); const [o, setO] = useState<string>(''); const ob = s.objets.find((x) => x.id === o);
  return <><Top titre={s.nom} sous={s.intro} /><div className="page"><div className="stage"><SceneArt id={id} sel={o} onPick={setO} noms={Object.fromEntries(s.objets.map((x) => [x.id, x.nom]))} /></div>
    {ob ? <div className="demande" aria-live="polite"><h2>{ob.nom}</h2><p className="consigne">{ob.q}</p><Listen small text={ob.q} /><button className="btn main" onClick={() => go(`souvenir-${id}-${ob.id}`)}>Raconter</button></div> : <p className="ask">Touchez un objet, ou regardez simplement.</p>}
    <div className="row wrap">{s.objets.map((x) => <button key={x.id} className="btn" aria-pressed={o === x.id} onClick={() => setO(x.id)}>{x.nom}</button>)}</div>
    <h2>Au fil du temps</h2><dl className="fiche">{s.temps.map((t) => <div key={t.p}><dt>{t.p}</dt><dd>{t.t}</dd></div>)}</dl><p className="nuance">{s.ailleurs}</p></div></>;
}
export function Ensemble() {
  const [i, setI] = useState(0); const { go } = useStore(); const e = ENSEMBLE[i];
  return <><Top titre="Raconter à deux générations" sous="Chacun pose une question à l’autre. On peut toujours dire « je passe »." /><div className="page"><div className="deux"><section><h2>Pour l’enfant</h2><p className="consigne">{e.petit}</p><Listen small text={e.petit} /></section><section><h2>Pour l’aîné</h2><p className="consigne">{e.grand}</p><Listen small text={e.grand} /></section></div><button className="btn main" onClick={() => setI((i + 1) % ENSEMBLE.length)}>Deux autres questions</button><button className="btn" onClick={() => go('souvenir')}>Garder ce que nous avons raconté</button><p className="tip">Vous pouvez aussi jouer ensemble à un atelier : l’un regarde, l’autre touche l’écran, puis on change.</p></div></>;
}
/* ---------- Enregistrement ---------- */
function Micro({ onAudio }: { onAudio: (b: Blob, nom: string) => void }) {
  const [ok, setOk] = useState(false); const [st, setSt] = useState<'pret' | 'rec' | 'non'>('pret'); const [s, setS] = useState(0); const rec = useRef<MediaRecorder | null>(null); const timer = useRef<any>(0); const [err, setErr] = useState('');
  useEffect(() => () => { clearInterval(timer.current); rec.current?.stream.getTracks().forEach((t) => t.stop()); }, []);
  const start = async () => {
    try {
      if (!navigator.mediaDevices?.getUserMedia || typeof MediaRecorder === 'undefined') throw Object.assign(new Error(), { name: 'NotSupported' });
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true }); const r = new MediaRecorder(stream); const parts: Blob[] = [];
      r.ondataavailable = (e) => { if (e.data.size) parts.push(e.data); }; r.onstop = () => { stream.getTracks().forEach((t) => t.stop()); clearInterval(timer.current); setSt('pret'); if (parts.length) onAudio(new Blob(parts, { type: r.mimeType || parts[0].type }), `Enregistrement du ${new Date().toLocaleDateString('fr-FR')}`); };
      r.start(); rec.current = r; setS(0); timer.current = setInterval(() => setS((x) => x + 1), 1000); setSt('rec');
    } catch (e: any) { setSt('non'); setErr(e?.name === 'NotAllowedError' ? 'Le micro n’est pas autorisé ici.' : e?.name === 'NotFoundError' ? 'Aucun micro n’a été trouvé.' : 'L’enregistrement n’est pas disponible dans ce navigateur.'); }
  };
  return <div className="micro"><label className="coche-l"><input type="checkbox" id="accord" checked={ok} onChange={(e) => setOk(e.target.checked)} /><span>La personne qui parle est d’accord pour être enregistrée.</span></label>
    {st === 'rec' ? <button className="btn danger" onClick={() => rec.current?.stop()}><i className="rond" />Arrêter ({Math.floor(s / 60)}:{String(s % 60).padStart(2, '0')})</button> : <button className="btn" disabled={!ok} onClick={start}>Enregistrer la voix</button>}
    {st === 'non' && <p className="note" role="status">{err} Vous pouvez ajouter un enregistrement fait avec le dictaphone de votre téléphone, ou écrire.</p>}
    <label className={'btn file' + (ok ? '' : ' off')}>Ajouter un fichier son<input type="file" accept="audio/*" disabled={!ok} onChange={(e) => { const f = e.target.files?.[0]; if (f) onAudio(f, f.name); e.target.value = ''; }} /></label></div>;
}
function Dessin({ onDone, onCancel }: { onDone: (b: Blob) => void; onCancel: () => void }) {
  const cv = useRef<HTMLCanvasElement>(null); const [c, setC] = useState('#201a2b'); const traits = useRef<{ c: string; p: number[][] }[]>([]); const on = useRef(false);
  const draw = () => { const x = cv.current!.getContext('2d')!; x.fillStyle = '#fffdf6'; x.fillRect(0, 0, 720, 720); x.lineWidth = 9; x.lineCap = x.lineJoin = 'round'; for (const t of traits.current) { x.strokeStyle = t.c; x.beginPath(); t.p.forEach(([a, b], i) => (i ? x.lineTo(a, b) : x.moveTo(a, b))); if (t.p.length === 1) x.lineTo(t.p[0][0] + 0.1, t.p[0][1]); x.stroke(); } };
  useEffect(draw, []); const pt = (e: React.PointerEvent) => { const r = cv.current!.getBoundingClientRect(); return [((e.clientX - r.left) / r.width) * 720, ((e.clientY - r.top) / r.height) * 720]; };
  return <div className="dessiner"><canvas ref={cv} width={720} height={720} aria-label="Zone de dessin" onPointerDown={(e) => { e.currentTarget.setPointerCapture(e.pointerId); on.current = true; traits.current.push({ c, p: [pt(e)] }); draw(); }} onPointerMove={(e) => { if (on.current) { traits.current[traits.current.length - 1].p.push(pt(e)); draw(); } }} onPointerUp={() => { on.current = false; }} onPointerCancel={() => { on.current = false; }} />
    <div className="encres" role="radiogroup" aria-label="Couleur">{[['#201a2b', 'Noir'], ['#a83a2c', 'Rouge'], ['#2f63b5', 'Bleu'], ['#2f7d5a', 'Vert'], ['#d59a3c', 'Ocre']].map(([v, n]) => <button key={v} role="radio" aria-checked={c === v} aria-label={n} style={{ background: v }} onClick={() => setC(v)} />)}</div>
    <div className="row"><button className="btn" onClick={() => { traits.current.pop(); draw(); }}>Annuler un trait</button><button className="btn" onClick={() => { traits.current = []; draw(); }}>Effacer</button></div><div className="row"><button className="btn" onClick={onCancel}>Fermer</button><button className="btn main" onClick={() => cv.current!.toBlob((b) => b && onDone(b), 'image/png')}>Garder le dessin</button></div></div>;
}
const DR = 'merveilles.brouillon';
export function Souvenir({ scene, objet }: { scene?: string; objet?: string }) {
  const { go } = useStore(); const S = SCENES.find((x) => x.id === scene); const q = S?.objets.find((x) => x.id === objet)?.q ?? '';
  const [m, setM] = useState<Memory>(() => { const v: Memory = { id: uid(), titre: '', texte: '', lieu: '', quand: '', qui: '', scene: scene ?? '', question: q, cree: new Date().toISOString() }; try { const d = JSON.parse(localStorage.getItem(DR) || 'null'); if (d && d.question === q) return { ...v, ...d }; } catch { /* */ } return v; });
  const [des, setDes] = useState(false); const [err, setErr] = useState(''); const [info, setInfo] = useState(false); const set = (f: Partial<Memory>) => setM((x) => ({ ...x, ...f }));
  useEffect(() => { try { const { titre, texte, lieu, quand, qui, question } = m; if (titre || texte || lieu || quand || qui) localStorage.setItem(DR, JSON.stringify({ titre, texte, lieu, quand, qui, question })); } catch { /* */ } }, [m]);
  const vide = !m.texte.trim() && !m.titre.trim() && !m.audio && !m.photo && !m.dessin; const f = useUrl(m.photo), d = useUrl(m.dessin), a = useUrl(m.audio);
  const garder = async () => { try { await putMemory({ ...m, titre: m.titre.trim() || (S ? S.nom : 'Souvenir'), cree: new Date().toISOString() }); try { localStorage.removeItem(DR); } catch { /* */ } go('memoire-' + m.id); } catch { setErr('Ce souvenir n’a pas pu être enregistré : l’espace de l’appareil est peut-être plein. Essayez avec une photo ou un son plus léger.'); } };
  return <><Top titre="Raconter un souvenir" sous={q || 'Comme il vient, dans le désordre s’il le faut.'} /><div className="page">{q && <Listen small text={q} />}
    <h2>Avec la voix</h2><Micro onAudio={(audio, audioNom) => set({ audio, audioNom })} />{a && <div className="ajout"><audio controls src={a} /><button className="btn small" onClick={() => set({ audio: undefined })}>Retirer le son</button></div>}
    <h2>Avec des mots</h2><label className="field">Votre récit<textarea id="recit" rows={6} value={m.texte} onChange={(e) => set({ texte: e.target.value })} placeholder="Je me souviens, ou j’imagine…" /></label><p className="tip">Vos mots sont gardés tels quels. Le jeu ne les corrige pas, ne les transcrit pas et n’invente rien.</p>
    <h2>Avec une image</h2><label className="btn file">Ajouter une photographie<input type="file" accept="image/*" onChange={(e) => { const x = e.target.files?.[0]; if (x) set({ photo: x }); e.target.value = ''; }} /></label>{f && <div className="ajout"><img src={f} alt="Photographie choisie" /><button className="btn small" onClick={() => set({ photo: undefined })}>Retirer la photo</button></div>}
    {des ? <Dessin onCancel={() => setDes(false)} onDone={(dessin) => { set({ dessin }); setDes(false); }} /> : <button className="btn" onClick={() => setDes(true)}>{d ? 'Refaire le dessin' : 'Dessiner'}</button>}{d && !des && <div className="ajout"><img src={d} alt="Votre dessin" /><button className="btn small" onClick={() => set({ dessin: undefined })}>Retirer le dessin</button></div>}
    <button className="btn" aria-expanded={info} onClick={() => setInfo(!info)}>{info ? 'Masquer les détails' : 'Ajouter un titre, un lieu, une date'}</button>
    {info && <><label className="field">Titre<input id="s-titre" value={m.titre} onChange={(e) => set({ titre: e.target.value })} /></label><label className="field">Qui raconte ?<input id="s-qui" value={m.qui} onChange={(e) => set({ qui: e.target.value })} /></label><label className="field">Quand, à peu près ?<input id="s-quand" value={m.quand} onChange={(e) => set({ quand: e.target.value })} placeholder="Vers 1962, un été, avant l’école…" /></label><label className="field">Où ?<input id="s-lieu" value={m.lieu} onChange={(e) => set({ lieu: e.target.value })} /></label></>}
    {err && <p className="note" role="alert">{err}</p>}<button className="btn main gros" disabled={vide} onClick={garder}>Garder ce souvenir</button><button className="btn" onClick={() => go('vie')}>Une autre fois</button></div></>;
}
export function MemoirePage({ id }: { id: string }) {
  const { go, up } = useStore(); const [m, setM] = useState<Memory | null | undefined>(); useEffect(() => { allMemories().then((a) => setM(a.find((x) => x.id === id) ?? null)).catch(() => setM(null)); }, [id]);
  if (!m) return <><Top titre={m === null ? 'Souvenir introuvable' : 'Un instant…'} /><div className="page"><button className="btn" onClick={() => go('vie')}>Le Musée de ma vie</button></div></>;
  return <><Top titre={m.titre || 'Souvenir'} sous={[m.qui, m.quand, m.lieu].filter(Boolean).join(', ')} /><div className="page">{m.question && <p className="tip">{m.question}</p>}<Media m={{ ...m, texte: '' }} />{m.texte && <><blockquote className="ecrit">{m.texte}</blockquote><Listen text={m.texte} /></>}<p className="tip">Gardé le {new Date(m.cree).toLocaleDateString('fr-FR')}, dans sa version originale.</p><button className="btn main" onClick={() => go('vie')}>Le Musée de ma vie</button><Confirm label="Effacer ce souvenir" ask="Effacer ce souvenir ? Il sera définitivement supprimé de cet appareil." yes="Oui, effacer" onYes={async () => { await deleteMemory(id); up((x) => ({ ...x, expos: x.expos.map((e) => ({ ...e, pieces: e.pieces.filter((q) => q !== 'm:' + id) })) })); go('vie'); }} /></div></>;
}
