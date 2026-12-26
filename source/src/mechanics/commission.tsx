import { useState } from 'react';
import type { MechProps } from '../core/types';
import { COMMISSION_ART, type Sel } from '../art/commissions';
import { Check, Options, useHint } from './kit';

/** Atelier de composition : des choix, des souhaits à concilier, plusieurs réponses possibles. */
export interface Slot { id: string; nom: string; opts: { v: string; label: string; sub?: string }[] }
/** Un souhait est une liste de cas ; il est satisfait si l'un des cas correspond entièrement. */
export interface Wish { t: string; any: Record<string, string[]>[] }
export interface CommissionCfg { slots: Slot[]; wishes: Wish[]; init: Sel; sol: Sel; guide: boolean }
export const wishOk = (w: Wish, s: Sel) => w.any.some((c) => Object.entries(c).every(([k, v]) => v.includes(s[k])));

export function Commission({ level, cfg, hint, free, init, miss, solve, keep }: MechProps) {
  const c = cfg as CommissionCfg; const [s, setS] = useState<Sel>(init ?? c.init); const [tab, setTab] = useState(c.slots[0].id); const [show, setShow] = useState(c.guide);
  const Art = COMMISSION_ART[level.id]; const slot = c.slots.find((x) => x.id === tab)!;
  useHint(hint, (h) => {
    const bad = c.slots.filter((x) => s[x.id] !== c.sol[x.id]);
    if (h >= 3) setShow(true);
    if (h === 3 && bad[0]) setTab(bad[0].id);
    if (h === 4) { setS({ ...s, ...Object.fromEntries(bad.slice(0, Math.max(1, bad.length - 1)).map((x) => [x.id, c.sol[x.id]])) }); }
    if (h === 5) setS(c.sol);
  });
  const check = () => { const w = c.wishes.find((x) => !wishOk(x, s)); setShow(true); w ? miss(`Un souhait demande encore votre attention : « ${w.t} »`) : solve(); };
  return (
    <>
      <div className="stage art">{Art(s)}</div>
      {!free && <ul className="wishes">{c.wishes.map((w) => { const ok = wishOk(w, s); return <li key={w.t} className={show && ok ? 'ok' : ''}><i aria-hidden="true">{show && ok ? '✓' : '·'}</i>{w.t}{show && <span className="vh">{ok ? ' (réalisé)' : ' (à concilier)'}</span>}</li>; })}</ul>}
      <div className="pills" role="tablist">{c.slots.map((x) => <button key={x.id} role="tab" aria-selected={tab === x.id} className="btn pill" onClick={() => setTab(x.id)}>{x.nom}</button>)}</div>
      <Options label={slot.nom} cols={1} value={s[tab]} set={(v) => setS({ ...s, [tab]: v })} opts={slot.opts} />
      {free ? <button className="btn main" onClick={() => keep(s)}>Garder cette création</button> : <Check onClick={check}>Présenter le projet</Check>}
    </>
  );
}
