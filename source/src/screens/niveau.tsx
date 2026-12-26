import { useEffect, useMemo, useRef, useState } from 'react';
import { afterLevel, askHint, declineHint, HINT_NAMES, newHints, newTrace, recordMiss, setMode as traceMode, shouldOffer, suggestMode, uid } from '../core/engines';
import { MODES, type Mode } from '../core/types';
import { useStore } from '../core/store';
import { Faits, Icon, Listen, Top } from '../core/ui';
import { EPOQUES } from '../content/epoques';
import { LEVEL, LEVELS } from '../content/levels';
import { SOURCES } from '../content/sources';
import { STYLE } from '../content/styles';
import { MECHANICS } from '../mechanics';
import { Objet } from '../art/objets';
import { Options } from '../mechanics/kit';

type Etape = 'intro' | 'jeu' | 'fin' | 'libre';
export function Niveau({ id }: { id: string }) {
  const l = LEVEL[id]; const { p, up, go, back } = useStore(); const E = EPOQUES[l.epoque - 1]; const trace = p.traces[l.mecanique] ?? newTrace(); const M = MECHANICS[l.mecanique];
  const [et, setEt] = useState<Etape>('intro'); const [mode, setMode] = useState<Mode>(trace.mode); const [h, setH] = useState(newHints); const [msg, setMsg] = useState<{ t: string; ok?: boolean } | null>(null); const [aide, setAide] = useState(false); const [passe, setPasse] = useState(false); const [essai, setEssai] = useState(0); const [garde, setGarde] = useState<{ id: string; titre: string } | null>(null);
  const top = useRef<HTMLDivElement>(null); const uneVersion = l.mecanique === 'dialogue';
  useEffect(() => { scrollTo(0, 0); top.current?.focus({ preventScroll: true }); }, [et, essai]);
  const start = (m: Mode, etape: Etape = 'jeu') => { setMode(m); setH(newHints()); setMsg(null); setAide(false); setPasse(false); setGarde(null); setEssai((e) => e + 1); setEt(etape); if (etape === 'jeu') up((x) => ({ ...x, traces: { ...x.traces, [l.mecanique]: (x.traces[l.mecanique]?.mode === m ? x.traces[l.mecanique] : traceMode(newTrace(), m)) } })); };
  const solve = () => { setMsg(null); setAide(false); up((x) => { const { [id]: _, ...vus } = x.vus; return { ...x, vus, faits: { ...x.faits, [id]: x.faits[id] ?? new Date().toISOString() }, traces: { ...x.traces, [l.mecanique]: afterLevel(x.traces[l.mecanique] ?? newTrace(mode), { hints: h.level, misses: h.misses }) } }; }); setEt('fin'); };
  const passer = () => { up((x) => (x.faits[id] ? x : { ...x, vus: { ...x.vus, [id]: new Date().toISOString() } })); setPasse(true); setMsg(null); setAide(false); setEt('fin'); };
  const keep = (params: any) => { const c = { id: uid(), levelId: id, titre: l.libre ? `${l.libre.replace(/^\S+ (une|un|d’autres|le|la) /, '').replace(/^./, (x) => x.toUpperCase())}` : l.titre, params, date: new Date().toISOString() }; up((x) => ({ ...x, creations: [c, ...x.creations] })); if (et === 'libre') { setGarde({ id: c.id, titre: c.titre }); scrollTo(0, 0); } };
  const demander = () => { setH(askHint); setAide(true); setMsg(null); };
  const consigne = `${l.objectif} ${l.regles.join(' ')}`; const suite = useMemo(() => LEVELS[(LEVELS.indexOf(l) + 1) % LEVELS.length], [id]); const sugg = suggestMode(trace);
  const mp = { level: l, cfg: l.cfg[mode], mode, hint: et === 'libre' ? 0 : h.level, miss: (t: string) => { setH(recordMiss); setMsg({ t }); }, info: (t: string) => setMsg({ t, ok: true }), solve, keep };

  if (et === 'intro') return (
    <div ref={top} tabIndex={-1} style={{ ['--c' as any]: E.c, ['--c2' as any]: E.c2 }}>
      <Top titre={l.titre} sous={E.nom} c={E.c} encre={E.encre}><div className="niche grand"><Objet id={id} /></div></Top>
      <div className="page"><p className="recit">{l.recit}</p><Listen text={`${l.titre}. ${l.recit} ${consigne}`} />
        <h2>Votre tâche</h2><p className="consigne">{l.objectif}</p>
        {!uneVersion && <><h2>Votre visite</h2><Options label="Version" cols={1} value={mode} set={setMode} opts={MODES.map((m) => ({ v: m.id, label: m.nom, sub: m.texte }))} /></>}
        <button className="btn main gros" onClick={() => start(mode)}>Commencer</button>
        {l.libre && <button className="btn" onClick={() => start(mode, 'libre')}>{l.libre} librement</button>}
        <p className="tip">Sans limite de temps. L’aide est toujours disponible, et ne retire rien.</p></div>
    </div>);

  if (et === 'jeu') return (
    <div ref={top} tabIndex={-1} className="jeu" style={{ ['--c' as any]: E.c, ['--c2' as any]: E.c2 }}>
      <div className="page"><h1 className="h-jeu">{l.titre}</h1><p className="consigne">{l.objectif}</p><div className="outils"><details className="regles"><summary>Règles</summary><ul>{l.regles.map((r) => <li key={r}>{r}</li>)}</ul></details><Listen small text={consigne} /></div>
        <M key={essai} {...mp} free={false} />
        {h.level === 5 && !uneVersion && <button className="btn" onClick={solve}>Poursuivre vers la découverte</button>}</div>
      <div className="dock">
        {aide && h.level > 0 && <div className="bulle aide" role="status"><b>{HINT_NAMES[h.level]}</b><p>{l.indices[h.level - 1]}</p><div className="row"><Listen small text={l.indices[h.level - 1]} />{h.level < 5 && <button className="btn small" onClick={demander}>Une aide de plus</button>}<button className="btn small" onClick={() => setAide(false)}>Fermer</button></div></div>}
        {msg && !aide && <div className={'bulle' + (msg.ok ? ' ok' : '')} role="status"><p>{msg.t}</p>{!msg.ok && shouldOffer(h) ? <div className="row"><button className="btn small main" onClick={demander}>Oui, un petit coup de pouce</button><button className="btn small" onClick={() => { setH(declineHint); setMsg(null); }}>Non, merci</button></div> : <button className="btn small" onClick={() => setMsg(null)}>{msg.ok ? 'Continuer' : 'J’essaie encore'}</button>}</div>}
        <nav className="playbar" aria-label="Commandes du niveau"><button onClick={() => setEt('intro')}><Icon n="back" />Quitter</button><button className="aide" onClick={() => (h.level === 0 || h.level === 5 || aide ? (h.level === 5 ? setAide(!aide) : demander()) : setAide(true))}><Icon n="aide" />Aide{h.level > 0 && ` ${h.level}/5`}</button><button onClick={passer}><Icon n="suite" />Passer</button></nav>
      </div>
    </div>);

  if (et === 'libre') return (
    <div ref={top} tabIndex={-1} className="jeu" style={{ ['--c' as any]: E.c, ['--c2' as any]: E.c2 }}>
      <div className="page"><h1 className="h-jeu">{l.libre}</h1>
        {garde ? <div className="merci" role="status"><h2>Votre création est au musée</h2><label className="field">Son titre<input id="titre-creation" value={garde.titre} onChange={(e) => { const titre = e.target.value; setGarde({ ...garde, titre }); up((x) => ({ ...x, creations: x.creations.map((c) => (c.id === garde.id ? { ...c, titre } : c)) })); }} /></label><button className="btn main" onClick={() => go('musee-creations')}>Voir dans mon musée</button><button className="btn" onClick={() => start(mode, 'libre')}>Créer encore</button></div>
          : <><p className="consigne">Ici, rien n’est à réussir. Essayez, changez, gardez ce qui vous plaît.</p><M key={essai} {...mp} free /></>}</div>
      <div className="dock"><nav className="playbar" aria-label="Commandes de l’atelier"><button onClick={() => setEt('intro')}><Icon n="back" />Quitter l’atelier</button></nav></div>
    </div>);

  const texte = l.decouverte.map((d) => d.t).join(' ');
  return (
    <div ref={top} tabIndex={-1} style={{ ['--c' as any]: E.c, ['--c2' as any]: E.c2 }}>
      <Top titre={passe ? l.titre : 'Quelle belle découverte !'} sous={passe ? 'Vous pourrez revenir quand vous voudrez.' : `${l.objet.nom} rejoint votre musée.`} c={E.c} encre={E.encre}><div className={'niche grand' + (passe ? '' : ' entre')}><Objet id={id} voile={passe} /></div>{!passe && <p className="cartel">{l.objet.note}</p>}</Top>
      <div className="page"><h2>Ce que l’on sait</h2><Listen text={texte} /><Faits d={l.decouverte} />
        {l.libre && <button className="btn main" onClick={() => start(mode, 'libre')}>{l.libre}</button>}
        <button className={'btn' + (l.libre ? '' : ' main')} onClick={() => go('niveau-' + suite.id)}>Suite de la visite : {suite.titre}</button>
        {!uneVersion && <div className="autre"><h2>Rejouer autrement</h2>{sugg && !passe && <p className="tip">{MODES.find((m) => m.id === sugg)!.nom} pourrait vous plaire la prochaine fois.</p>}<div className="col">{MODES.map((m) => <button key={m.id} className="btn" onClick={() => start(m.id)}>{m.nom}</button>)}</div></div>}
        {uneVersion && <button className="btn" onClick={() => start(mode)}>Explorer un autre chemin</button>}
        <h2>Pour aller plus loin</h2><ul className="liens">{l.styles.filter((s) => STYLE[s]).map((s) => <li key={s}><button className="lien" onClick={() => go('style-' + s)}>{STYLE[s].nom}</button></li>)}</ul>
        <h3 className="h3">Sources</h3><ul className="sources">{l.sources.map((s) => <li key={s}><a href={SOURCES[s].url} target="_blank" rel="noreferrer">{SOURCES[s].nom}</a><small>{SOURCES[s].org}{!SOURCES[s].consulte && ' (point de départ conseillé)'}</small></li>)}</ul>
        <button className="btn" onClick={() => go('salle-' + l.epoque)}>Retour à la salle {E.rom}</button><button className="btn" onClick={back}>Quitter</button></div>
    </div>);
}
