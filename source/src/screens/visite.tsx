import { useEffect, useMemo, useState } from 'react';
import { useStore } from '../core/store';
import { dayIndex, seasonOf } from '../core/engines';
import { Icon, Listen, Top } from '../core/ui';
import { EPOQUES, GALERIES } from '../content/epoques';
import { LEVEL, LEVELS, PREVUS } from '../content/levels';
import { MAP_H, MAP_PATHS, MAP_W } from '../content/mapPaths';
import { FRANCOPHONIE, METROPOLE, OUTREMER } from '../content/regions';
import { SOURCES } from '../content/sources';
import { A_DOCUMENTER, CLASSES, STYLE, STYLES } from '../content/styles';
import { SAISONS } from '../content/vie';
import { Enfilade } from '../art/enfilade';
import { Objet } from '../art/objets';
import { Options, hit } from '../mechanics/kit';

export function Carte({ id }: { id: string }) {
  const { p, go } = useStore(); const l = LEVEL[id]; const f = !!p.faits[id];
  return <button className="carte-n" onClick={() => go('niveau-' + id)}><span className="niche"><Objet id={id} /></span><span className="tx"><b>{l.titre}</b><small>{f ? `${l.objet.nom} au musée` : p.vus[id] ? 'À retrouver quand vous voudrez' : l.objectif}</small></span></button>;
}
export const Lien = ({ to, t, s }: { to: string; t: string; s?: string }) => { const { go } = useStore(); return <button className="porte" onClick={() => go(to)}><span><b>{t}</b>{s && <small>{s}</small>}</span><Icon n="suite" /></button>; };

export function Accueil() {
  const { p, up, go } = useStore(); const s = p.salle; const E = EPOQUES[s - 1]; const [an, setAn] = useState<'avant' | 'arriere' | ''>(''); const now = new Date(); const S = SAISONS[seasonOf(now, p.reglages.sud)], j = dayIndex(now);
  const move = (d: number) => { setAn(d > 0 ? 'avant' : 'arriere'); up((x) => ({ ...x, salle: Math.max(1, Math.min(10, x.salle + d)) })); }; const niv = S.niveaux[j % S.niveaux.length]; const nb = Object.keys(p.faits).length;
  return (
    <div className="accueil" style={{ ['--c' as any]: E.c, ['--c2' as any]: E.c2 }}>
      <section className="hero" style={{ background: E.c2 }}>
        <div className="titre" style={{ background: E.c, color: E.encre }}><h1>Les Merveilles du Temps</h1><button className="btn ghost" onClick={() => go('reglages')}><Icon n="reg" />Réglages</button></div>
        <div className="vue"><Enfilade salle={s} anim={an} /></div>
        <div className="seuil"><p aria-live="polite"><b>{E.nom}</b><span>Salle {E.rom} sur X, {E.dates.charAt(0).toLowerCase() + E.dates.slice(1)}</span></p>
          <button className="btn clair gros" onClick={() => go('salle-' + s)}>Entrer dans la salle</button>
          <div className="row"><button className="btn ghost" disabled={s === 1} onClick={() => move(-1)}>← Salle {s > 1 ? EPOQUES[s - 2].rom : ''}</button><button className="btn ghost" disabled={s === 10} onClick={() => move(1)}>Salle {s < 10 ? EPOQUES[s].rom : ''} →</button></div></div>
      </section>
      <div className="page large">
        {nb === 0 && <p className="recit">Vous voici conservateur d’un musée imaginaire. Traversez les siècles, réparez ce qui est abîmé, essayez, dessinez. Chaque découverte rejoint vos collections.</p>}
        <section><h2>Aujourd’hui au musée</h2><p className="tip">{S.nom}. {S.texte}</p><Carte id={niv} /><blockquote className="question">{S.questions[j % S.questions.length]}</blockquote><Lien to="saison" t="Le programme de la saison" s="Une œuvre, une question, un souvenir, une promenade" /></section>
        <section><h2>D’autres chemins</h2><div className="portes"><Lien to="atlas" t="L’atlas du temps" s="Les dix salles, d’un coup d’œil" /><Lien to="carte" t="La carte des régions" s="Treize régions et les Outre-mer" /><Lien to="galeries" t="Les galeries du savoir" s="Sciences, idées, lettres, inventions" /><Lien to="registre" t="Styles et métiers d’art" s={`${STYLES.length} fiches illustrées de couleurs`} /><Lien to="monde" t="Cultures francophones" s="Des histoires distinctes, une langue partagée" /><Lien to="propos" t="À propos du musée" s="Sources, droits, niveaux terminés et prévus" /></div></section>
      </div>
    </div>);
}
export function Atlas() {
  const { p, go } = useStore();
  return <><Top titre="L’atlas du temps" sous="Dix salles, reliées par des milliers de mains." /><div className="page large"><ol className="atlas">{EPOQUES.map((e) => { const ns = LEVELS.filter((l) => l.epoque === e.n), f = ns.filter((l) => p.faits[l.id]).length; return <li key={e.n}><button style={{ background: e.c, color: e.encre }} onClick={() => go('salle-' + e.n)}><span className="rom">{e.rom}</span><span><b>{e.nom}</b><small>{e.dates}</small><small>{f} découverte{f > 1 ? 's' : ''} sur {ns.length}</small></span></button></li>; })}</ol></div></>;
}
export function Salle({ n }: { n: number }) {
  const e = EPOQUES[n - 1]; const { up, go } = useStore(); useEffect(() => up((x) => (x.salle === n ? x : { ...x, salle: n })), [n]);
  const txt = `${e.nom}. ${e.texte} ${e.nuance ?? ''}`; const prev = PREVUS.filter((x) => x.epoque === n);
  return <><Top titre={e.nom} sous={e.dates} c={e.c} encre={e.encre}><p className="pigment"><i style={{ background: e.c2 }} />Couleur de la salle : {e.pigment.toLowerCase()}</p></Top>
    <div className="page large"><p className="recit">{e.texte}</p><Listen text={txt} />{e.nuance && <p className="nuance">{e.nuance}</p>}
      <h2>À explorer</h2><div className="cartes">{LEVELS.filter((l) => l.epoque === n).map((l) => <Carte key={l.id} id={l.id} />)}</div>
      {prev.length > 0 && <><h2>En préparation</h2><ul className="prevus">{prev.map((x) => <li key={x.titre}>{x.titre}</li>)}</ul><p className="tip">Ces ateliers ne sont pas encore jouables.</p></>}
      <h2>Dans cette salle, on parle de</h2><p>{e.sujets.map((x, i) => (i && !/^Encyclopédie/.test(x) ? x.charAt(0).toLowerCase() + x.slice(1) : x)).join(', ')}.</p>
      <div className="row">{n > 1 && <button className="btn" onClick={() => go('salle-' + (n - 1))}>← Salle {EPOQUES[n - 2].rom}</button>}{n < 10 && <button className="btn" onClick={() => go('salle-' + (n + 1))}>Salle {EPOQUES[n].rom} →</button>}</div></div></>;
}
export function CarteRegions() {
  const { go, p } = useStore(); const [s, setS] = useState<string | null>(null); const R = METROPOLE.find((r) => r.code === s); const fait = (c: string) => LEVELS.some((l) => l.region === c && p.faits[l.id]);
  return <><Top titre="La carte des régions" sous="Chaque région a ses gestes, ses langues et ses lumières." /><div className="page large">
    <div className="carte-fr"><svg viewBox={`-6 -4 ${MAP_W + 12} ${MAP_H + 8}`} role="group" aria-label="Carte de la France métropolitaine">{METROPOLE.map((r) => <path key={r.code} d={MAP_PATHS[r.code].d} {...hit(r.nom, () => setS(r.code), s === r.code)} className={'hit reg' + (s === r.code ? ' on' : '') + (fait(r.code) ? ' fait' : '')} />)}{METROPOLE.filter((r) => LEVELS.some((l) => l.region === r.code)).map((r) => { const [x, y] = MAP_PATHS[r.code].c; return <circle key={r.code} cx={x} cy={y} r="6" className={'pt' + (fait(r.code) ? ' fait' : '')} />; })}</svg></div>
    <p className="tip">Un point signale un atelier jouable.</p>
    {R ? <div className="choix" aria-live="polite"><h2>{R.nom}</h2><p>{R.texte}</p><button className="btn main" onClick={() => go('region-' + R.code)}>Visiter</button></div> : <p className="ask">Touchez une région, ou choisissez-la dans la liste.</p>}
    <h2>Outre-mer</h2><p>Des histoires, des langues et des créations qui ont leur propre centre.</p><div className="liste">{OUTREMER.map((r) => <Lien key={r.code} to={'region-' + r.code} t={r.nom} />)}</div>
    <h2>Régions de métropole</h2><div className="liste">{[...METROPOLE].sort((a, b) => a.nom.localeCompare(b.nom, 'fr')).map((r) => <Lien key={r.code} to={'region-' + r.code} t={r.nom} />)}</div>
  </div></>;
}
export function RegionPage({ code }: { code: string }) {
  const r = [...METROPOLE, ...OUTREMER].find((x) => x.code === code)!; const ns = LEVELS.filter((l) => l.region === code); const s = r.source ? SOURCES[r.source] : null; const txt = `${r.nom}. ${r.texte} ${r.tresors.map((t) => t.join('. ')).join(' ')}`;
  return <><Top titre={r.nom} sous={r.texte} /><div className="page">{MAP_PATHS[code] && <Contour code={code} />}<Listen text={txt} /><dl className="tresors">{r.tresors.map(([a, b]) => <div key={a}><dt>{a}</dt><dd>{b}</dd></div>)}</dl><h2>Langues</h2><p>{r.langues}.</p>
    <h2>Ateliers</h2>{ns.length ? <div className="cartes">{ns.map((l) => <Carte key={l.id} id={l.id} />)}</div> : <p>Aucun atelier n’est encore jouable ici. Ceux de ce territoire devront être conçus avec des sources et des personnes qui en portent la culture.</p>}
    {s && <><h3 className="h3">Source</h3><ul className="sources"><li><a href={s.url} target="_blank" rel="noreferrer">{s.nom}</a><small>{s.org}</small></li></ul></>}</div></>;
}
function Contour({ code }: { code: string }) {
  const d = MAP_PATHS[code].d; const b = useMemo(() => { const n = d.match(/-?[\d.]+/g)!.map(Number); const x = n.filter((_, i) => i % 2 === 0), y = n.filter((_, i) => i % 2); const a = Math.min(...x), c = Math.min(...y); return [a - 3, c - 3, Math.max(...x) - a + 6, Math.max(...y) - c + 6].join(' '); }, [d]);
  return <svg viewBox={b} className="contour" aria-hidden="true"><path d={d} /></svg>;
}
export function Monde() {
  return <><Top titre="Cultures francophones" sous="Parler français ne veut pas dire partager une seule histoire." /><div className="page large"><p className="recit">Chaque culture est présentée pour elle-même. Ces pages sont des introductions ; leurs ateliers sont en préparation.</p><div className="monde">{FRANCOPHONIE.map((f) => <article key={f.nom}><h2>{f.nom}</h2><p>{f.texte}</p><p><b>À découvrir.</b> {f.decouvrir}</p><p className="nuance">{f.contexte}</p><Listen small text={`${f.nom}. ${f.texte} À découvrir : ${f.decouvrir} ${f.contexte}`} /></article>)}</div></div></>;
}
export function Galeries() {
  const [g, setG] = useState(GALERIES[0].id); const G = GALERIES.find((x) => x.id === g)!;
  return <><Top titre="Les galeries du savoir" sous="Les mêmes ateliers, rangés par curiosité." /><div className="page large"><Options label="Galerie" cols={2} value={g} set={setG} opts={GALERIES.map((x) => ({ v: x.id, label: x.nom }))} /><p className="recit">{G.texte}</p><div className="cartes">{LEVELS.filter((l) => l.galeries.includes(g as any)).map((l) => <Carte key={l.id} id={l.id} />)}</div></div></>;
}
export function Registre() {
  const { go } = useStore(); const [c, setC] = useState('A');
  return <><Top titre="Styles et métiers d’art" sous="Matières, gestes, couleurs et contextes." /><div className="page large"><Options label="Famille" cols={1} value={c} set={setC} opts={Object.entries(CLASSES).map(([v, label]) => ({ v, label }))} />
    <h2>{CLASSES[c]}</h2><div className="styles">{STYLES.filter((s) => s.classe === c).map((s) => <button key={s.id} onClick={() => go('style-' + s.id)}><span className="pal">{s.palette.map((x) => <i key={x} style={{ background: x }} />)}</span><b>{s.nom}</b><small>{s.epoque}</small></button>)}</div>
    <h3 className="h3">À documenter</h3><p className="tip">{A_DOCUMENTER[c]}.</p></div></>;
}
export function StylePage({ id }: { id: string }) {
  const s = STYLE[id]; const ns = LEVELS.filter((l) => l.styles.includes(id));
  const L: [string, string][] = [['Époque', s.epoque], ['Région', s.region], ['Matières', s.materiel], ['Technique', s.technique], ['Composition', s.composition], ['On le reconnaît à', s.traits], ['Contexte', s.contexte], ['Dans le jeu', s.mecaniques.join(', ')], ['Précautions', s.restrictions], ['Droits', s.droits], ['Classement', `${s.classe}. ${CLASSES[s.classe]}`], ['Identifiant', s.id]];
  return <><Top titre={s.nom} sous={CLASSES[s.classe]} /><div className="page"><div className="pal gros">{s.palette.map((x) => <i key={x} style={{ background: x }} />)}</div><Listen text={`${s.nom}. ${s.contexte} ${s.traits}. Matières : ${s.materiel}. Technique : ${s.technique}.`} /><dl className="fiche">{L.map(([a, b]) => <div key={a}><dt>{a}</dt><dd>{b}</dd></div>)}</dl>
    {ns.length > 0 && <><h2>À essayer</h2><div className="cartes">{ns.map((l) => <Carte key={l.id} id={l.id} />)}</div></>}<h3 className="h3">Sources</h3><ul className="sources">{s.sources.map((x) => <li key={x}><a href={SOURCES[x].url} target="_blank" rel="noreferrer">{SOURCES[x].nom}</a><small>{SOURCES[x].org}{!SOURCES[x].consulte && ' (point de départ conseillé)'}</small></li>)}</ul></div></>;
}
export function SaisonPage() {
  const { p, go } = useStore(); const now = new Date(); const cur = seasonOf(now, p.reglages.sud); const [k, setK] = useState<string>(cur); const S = SAISONS[k], j = dayIndex(now); const st = STYLES[(j * 7) % STYLES.length]; const n = (a: string[], d = 0) => a[(j + d) % a.length]; const sci = LEVELS.filter((l) => l.galeries.includes('sciences')); const at = LEVELS.filter((l) => l.libre);
  return <><Top titre="Le programme de la saison" sous="Il change chaque jour. Rien ne disparaît : tout reste accessible." /><div className="page large"><Options label="Saison" cols={2} value={k} set={setK} opts={Object.entries(SAISONS).map(([v, x]) => ({ v, label: x.nom + (v === cur ? ', maintenant' : '') }))} />
    <h2>Une œuvre à découvrir</h2><Carte id={n(S.niveaux)} /><h2>Une question à garder en poche</h2><blockquote className="question">{n(S.questions)}</blockquote><Listen small text={n(S.questions)} />
    <h2>Un geste d’artisan</h2><Lien to={'style-' + st.id} t={st.nom} s={st.technique} /><h2>Une découverte scientifique</h2><Carte id={sci[j % sci.length].id} /><h2>Un atelier libre</h2><Carte id={at[j % at.length].id} />
    <h2>Un souvenir à raconter</h2><p>{n(S.souvenirs)}, si vous en avez envie.</p><button className="btn" onClick={() => go('souvenir')}>Raconter</button><h2>Une promenade</h2><p>{n(S.promenades)}</p></div></>;
}
