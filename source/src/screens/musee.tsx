import { useEffect, useState } from 'react';
import { useStore } from '../core/store';
import { uid } from '../core/engines';
import { Confirm, Icon, Listen, Top } from '../core/ui';
import { LEVEL, LEVELS } from '../content/levels';
import { EXPOS } from '../content/vie';
import { Objet } from '../art/objets';
import { CreationArt } from '../mechanics';
import { allMemories, type Memory } from '../core/save';
import { Lien } from './visite';
import { Media } from './vie';

const Tabs = ({ on }: { on: string }) => { const { go } = useStore(); return <div className="tabs" role="tablist">{[['musee', 'Collection'], ['musee-creations', 'Créations'], ['musee-expos', 'Expositions']].map(([r, t]) => <button key={r} role="tab" aria-selected={on === r} onClick={() => go(r)}>{t}</button>)}</div>; };
export function Musee() {
  const { p, go } = useStore(); const genres = [...new Set(LEVELS.map((l) => l.objet.genre))]; const n = Object.keys(p.faits).length;
  return <><Top titre="Mon musée" sous={n ? `${n} pièce${n > 1 ? 's' : ''} réunie${n > 1 ? 's' : ''} sur ${LEVELS.length}` : 'Vos premières niches attendent leurs objets.'} /><Tabs on="musee" /><div className="page large">{genres.map((g) => <section key={g}><h2>{g}</h2><div className="collection">{LEVELS.filter((l) => l.objet.genre === g).map((l) => { const f = p.faits[l.id]; return <button key={l.id} onClick={() => go('niveau-' + l.id)}><span className="niche"><Objet id={l.id} voile={!f} /></span><b>{f ? l.objet.nom : 'À découvrir'}</b><small>{f ? l.objet.note : l.titre}</small></button>; })}</div></section>)}</div></>;
}
export function Creations() {
  const { p, up } = useStore(); const at = LEVELS.filter((l) => l.libre);
  return <><Top titre="Mes créations" sous="Tout ce que vous avez composé, peint, tissé ou écrit." /><Tabs on="musee-creations" /><div className="page large">{p.creations.length === 0 && <p className="recit">Rien n’est encore accroché. Choisissez un atelier : aucun n’a de condition de réussite.</p>}
    <div className="creas">{p.creations.map((c) => <figure key={c.id}><CreationArt c={c} /><figcaption><label className="field"><span className="vh">Titre</span><input id={'t' + c.id} value={c.titre} onChange={(e) => up((x) => ({ ...x, creations: x.creations.map((y) => (y.id === c.id ? { ...y, titre: e.target.value } : y)) }))} /></label><small>{LEVEL[c.levelId]?.titre}, {new Date(c.date).toLocaleDateString('fr-FR')}</small><Confirm label="Retirer" ask={`Retirer « ${c.titre} » du musée ? Cette création sera effacée.`} yes="Oui, retirer" onYes={() => up((x) => ({ ...x, creations: x.creations.filter((y) => y.id !== c.id), expos: x.expos.map((e) => ({ ...e, pieces: e.pieces.filter((q) => q !== 'c:' + c.id) })) }))} /></figcaption></figure>)}</div>
    <h2>Les ateliers libres</h2><div className="portes">{at.map((l) => <Lien key={l.id} to={'niveau-' + l.id} t={l.libre!} s={l.titre} />)}</div></div></>;
}
export function Expos() {
  const { p, up, go } = useStore(); const [t, setT] = useState('');
  const creer = (titre: string) => { const e = { id: uid(), titre, texte: '', pieces: [] }; up((x) => ({ ...x, expos: [e, ...x.expos] })); go('expo-' + e.id); };
  return <><Top titre="Mes expositions" sous="Rapprochez des pièces, donnez-leur un titre, invitez quelqu’un." /><Tabs on="musee-expos" /><div className="page large">{p.expos.length > 0 && <div className="portes">{p.expos.map((e) => <Lien key={e.id} to={'expo-' + e.id} t={e.titre || 'Sans titre'} s={`${e.pieces.length} pièce${e.pieces.length > 1 ? 's' : ''}`} />)}</div>}
    <h2>Nouvelle exposition</h2><label className="field">Votre titre<input id="titre-expo" value={t} onChange={(e) => setT(e.target.value)} placeholder="Le titre qui vous plaît" /></label><button className="btn main" disabled={!t.trim()} onClick={() => creer(t.trim())}>Créer l’exposition</button><h3 className="h3">Ou partez d’une idée</h3><div className="idees">{EXPOS.map((x) => <button key={x} className="btn" onClick={() => creer(x)}>{x}</button>)}</div></div></>;
}
export function ExpoPage({ id }: { id: string }) {
  const { p, up, back } = useStore(); const e = p.expos.find((x) => x.id === id); const [ed, setEd] = useState(!e?.pieces.length); const [ms, setMs] = useState<Memory[]>([]); useEffect(() => { allMemories().then(setMs).catch(() => {}); }, []);
  if (!e) return <><Top titre="Exposition introuvable" /><div className="page"><button className="btn" onClick={back}>Retour</button></div></>;
  const set = (f: Partial<typeof e>) => up((x) => ({ ...x, expos: x.expos.map((y) => (y.id === id ? { ...y, ...f } : y)) })); const tog = (k: string) => set({ pieces: e.pieces.includes(k) ? e.pieces.filter((x) => x !== k) : [...e.pieces, k] }); const mv = (i: number, d: number) => { const a = e.pieces.slice(); [a[i], a[i + d]] = [a[i + d], a[i]]; set({ pieces: a }); };
  const obs = LEVELS.filter((l) => p.faits[l.id]);
  const piece = (k: string) => { const [g, i] = [k[0], k.slice(2)]; if (g === 'o' && LEVEL[i]) return { art: <span className="niche"><Objet id={i} /></span>, t: LEVEL[i].objet.nom, s: LEVEL[i].objet.note }; const c = p.creations.find((x) => x.id === i); if (g === 'c' && c) return { art: <CreationArt c={c} />, t: c.titre, s: 'Création personnelle' }; const m = ms.find((x) => x.id === i); if (g === 'm' && m) return { art: <Media m={m} />, t: m.titre || 'Souvenir', s: [m.qui, m.quand].filter(Boolean).join(', ') }; return null; };
  const Case = ({ k, t }: { k: string; t: string }) => <button className="opt" role="checkbox" aria-checked={e.pieces.includes(k)} onClick={() => tog(k)}><span className="coche">{e.pieces.includes(k) ? '✓' : ''}</span><span>{t}</span></button>;
  if (ed) return <><Top titre="Préparer l’exposition" /><div className="page"><label className="field">Titre<input id="e-titre" value={e.titre} onChange={(x) => set({ titre: x.target.value })} /></label><label className="field">Texte d’accueil<textarea id="e-texte" rows={3} value={e.texte} onChange={(x) => set({ texte: x.target.value })} placeholder="Pourquoi avez-vous réuni ces pièces ?" /></label>
    <h2>Pièces du musée</h2>{obs.length ? <div className="opts">{obs.map((l) => <Case key={l.id} k={'o:' + l.id} t={l.objet.nom} />)}</div> : <p className="tip">Les objets rejoindront cette liste au fil de vos visites.</p>}{p.creations.length > 0 && <><h2>Vos créations</h2><div className="opts">{p.creations.map((c) => <Case key={c.id} k={'c:' + c.id} t={c.titre} />)}</div></>}{ms.length > 0 && <><h2>Vos souvenirs</h2><div className="opts">{ms.map((m) => <Case key={m.id} k={'m:' + m.id} t={m.titre || 'Souvenir'} />)}</div></>}
    {e.pieces.length > 1 && <><h2>Ordre de la visite</h2><ol className="ordre">{e.pieces.map((k, i) => <li key={k}><span>{piece(k)?.t ?? 'Pièce absente'}</span><button className="btn sq" aria-label="Monter" disabled={!i} onClick={() => mv(i, -1)}>↑</button><button className="btn sq" aria-label="Descendre" disabled={i === e.pieces.length - 1} onClick={() => mv(i, 1)}>↓</button></li>)}</ol></>}
    <button className="btn main" onClick={() => setEd(false)}>Ouvrir l’exposition</button><Confirm label="Supprimer l’exposition" ask="Supprimer cette exposition ? Les pièces restent au musée." yes="Oui, supprimer" onYes={() => { up((x) => ({ ...x, expos: x.expos.filter((y) => y.id !== id) })); back(); }} /></div></>;
  return <><Top titre={e.titre || 'Sans titre'} sous={e.texte} /><div className="page large">{e.pieces.length === 0 && <p className="recit">Les murs sont encore vides.</p>}<div className="mur">{e.pieces.map((k) => { const x = piece(k); return x && <figure key={k}>{x.art}<figcaption><b>{x.t}</b><small>{x.s}</small></figcaption></figure>; })}</div><Listen text={`${e.titre}. ${e.texte}. ${e.pieces.map((k) => piece(k)?.t ?? '').join('. ')}`} /><button className="btn" onClick={() => setEd(true)}><Icon n="reg" />Modifier l’exposition</button></div></>;
}
