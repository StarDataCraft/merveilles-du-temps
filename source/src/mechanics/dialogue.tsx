import { useState } from 'react';
import type { MechProps } from '../core/types';
import { Options } from './kit';
/** Expérience de pensée : des positions défendues sérieusement, aucune réponse attendue. */
export interface Noeud { qui: string; t: string; choix?: { t: string; to: string }[] }
export interface DialogueCfg { debut: string; noeuds: Record<string, Noeud>; fin: string }
export function Dialogue({ cfg, init, solve, keep, free }: MechProps) {
  const c = cfg as DialogueCfg; const [path, setPath] = useState<{ id: string; dit?: string }[]>([{ id: c.debut }]); const [txt, setTxt] = useState<string>(init?.text ?? '');
  const cur = c.noeuds[path[path.length - 1].id];
  const Ecrire = <label className="field">{c.fin}<textarea id="pensee" rows={5} value={txt} onChange={(e) => setTxt(e.target.value)} placeholder="Écrivez si vous le souhaitez." /></label>;
  if (free) return <>{Ecrire}<button className="btn main" disabled={!txt.trim()} onClick={() => keep({ text: txt })}>Garder cette pensée</button></>;
  return <>
    <div className="salon">{path.map((p, i) => { const n = c.noeuds[p.id]; return <div key={i}>{p.dit && <p className="moi"><b>Vous</b>{p.dit}</p>}<p className="eux"><b>{n.qui}</b>{n.t}</p></div>; })}</div>
    {cur.choix ? <><p className="ask">Que répondez-vous ?</p><Options label="Réponses" cols={1} value={null} set={(k: number) => setPath([...path, { id: cur.choix![k].to, dit: cur.choix![k].t }])} opts={cur.choix.map((x, i) => ({ v: i, label: x.t }))} /></>
      : <>{Ecrire}<button className="btn main check" onClick={() => { if (txt.trim()) keep({ text: txt }); solve(); }}>{txt.trim() ? 'Garder ma pensée et conclure' : 'Conclure la conversation'}</button></>}
    {path.length > 1 && <button className="btn" onClick={() => setPath(path.slice(0, -1))}>Revenir à la question précédente</button>}</>;
}
