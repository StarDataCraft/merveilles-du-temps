import { useMemo, useState } from 'react';
import type { MechProps } from '../core/types';
import { shuffled } from '../core/engines';
import { braille, sameSet } from './logic';
import { Check, Options, useHint } from './kit';

/* ===== Typographe : dans le composteur, les caractères se lisent tête en bas ===== */
export const Plomb = ({ ch, on, mark }: { ch: string; on?: boolean; mark?: boolean }) => <span className={`plomb${on ? ' on' : ''}${mark ? ' mark' : ''}`}><i>{ch}</i></span>;
export const Epreuve = ({ text }: { text: string }) => <div className="epreuve" aria-label={`Épreuve imprimée : ${text}`}>{text || ' '}</div>;
export function Typographe({ cfg, hint, free, init, miss, info, solve, keep }: MechProps) {
  const mot: string = cfg.mot, n = mot.replace(/ /g, '').length; const cible = mot.replace(/ /g, '');
  const casse: string[] = useMemo(() => (free ? 'abcdefghijlmnopqrstuvéè'.split('') : shuffled([...new Set((cible + cfg.pieges).split(''))], 7)), []);
  const [v, setV] = useState<string>(init?.text ?? ''); const [tire, setTire] = useState<string | null>(null); const [mark, setMark] = useState<number[]>([]); const [help, setHelp] = useState(false);
  useHint(hint, (h) => { if (h >= 3) setHelp(true); if (h === 4) { let k = 0; while (v[k] === cible[k] && k < n) k++; setV(cible.slice(0, Math.min(n, k + Math.ceil(n / 3)))); setMark([]); } if (h === 5) { setV(cible); setMark([]); } });
  const spaced = (t: string) => { if (free) return t; let o = '', i = 0; for (const ch of mot) { if (ch === ' ') o += ' '; else if (i < t.length) o += t[i++]; else break; } return o; };
  const add = (ch: string) => { if (v.length < (free ? 14 : n)) setV(v + ch); setTire(null); setMark([]); };
  const check = () => { setTire(spaced(v)); if (v === cible) { info('L’épreuve est parfaite.'); return setTimeout(solve, 900); } const w = [...v].flatMap((c, i) => (c === cible[i] ? [] : [i])); setMark(w); miss(v.length < n ? 'La ligne n’est pas encore complète. Regardez l’épreuve.' : 'Regardez l’épreuve : certaines lettres trompent l’œil une fois retournées.'); };
  return (
    <>
      {!free && <div className="modele"><span>À imprimer</span><b>{mot}</b></div>}
      <div className="composteur" aria-label="Composteur">{(free ? [...v, ''] : Array.from({ length: n }, (_, i) => v[i] ?? '')).map((ch, i) => <Plomb key={i} ch={ch} on={i === v.length} mark={mark.includes(i)} />)}</div>
      {tire !== null && <Epreuve text={tire} />}
      <p className="tip">{help ? 'Repère : imprimé, chaque caractère bascule de haut en bas. Le nom de chaque lettre est maintenant indiqué dessous.' : 'Dans la casse, chaque caractère est vu tête en bas, comme par le typographe.'}</p>
      <div className="casse">{casse.map((ch) => <button key={ch} onClick={() => add(ch)} aria-label={help || free ? `Caractère ${ch}` : 'Caractère de plomb ' + (casse.indexOf(ch) + 1)}><Plomb ch={ch} />{(help || free) && <small>{ch}</small>}</button>)}{free && <button onClick={() => add(' ')}><Plomb ch="" /><small>espace</small></button>}</div>
      <div className="row"><button className="btn" disabled={!v} onClick={() => { setV(v.slice(0, -1)); setTire(null); setMark([]); }}>Retirer une lettre</button><button className="btn" disabled={!v} onClick={() => { setV(''); setTire(null); setMark([]); }}>Vider</button></div>
      {free ? <div className="row"><button className="btn" onClick={() => setTire(v)}>Tirer une épreuve</button><button className="btn main" disabled={!v.trim()} onClick={() => keep({ text: v })}>Garder cette création</button></div> : <Check onClick={check}>Tirer une épreuve</Check>}
    </>
  );
}

/* ===== Braille ===== */
export const Cellule = ({ p, big, set, mark }: { p: number[]; big?: boolean; set?: (n: number) => void; mark?: number[] }) => <span className={'cellule' + (big ? ' big' : '')}>{[1, 4, 2, 5, 3, 6].map((n) => set ? <button key={n} aria-pressed={p.includes(n)} aria-label={`Point ${n}`} className={(p.includes(n) ? 'on' : '') + (mark?.includes(n) ? ' mark' : '')} onClick={() => set(n)}><i />{big && <small>{n}</small>}</button> : <i key={n} className={p.includes(n) ? 'on' : ''} />)}</span>;
export function Braille({ cfg, hint, free, init, miss, info, solve, keep }: MechProps) {
  const [mot, setMot] = useState<string>(free ? init?.mot ?? '' : cfg.mot); const [i, setI] = useState(0); const [p, setP] = useState<number[]>([]); const [mark, setMark] = useState<number[]>([]); const [fait, setFait] = useState<string>('');
  const cible = braille(mot[i] ?? ''); const tog = (n: number) => { setP((x) => (x.includes(n) ? x.filter((y) => y !== n) : [...x, n])); setMark([]); };
  useHint(hint, (h) => { if (h === 3) setMark([1, 2, 3, 4, 5, 6].filter((n) => cible.includes(n) !== p.includes(n))); if (h === 4) { setP(cible); setMark([]); } if (h === 5) { setFait(mot.slice(0, -1)); setI(mot.length - 1); setP(braille(mot[mot.length - 1])); setMark([]); } });
  if (free) return <><label className="field">Un mot ou un prénom<input id="mot" value={mot} maxLength={12} onChange={(e) => setMot(e.target.value.toLowerCase().normalize('NFD').replace(/[^a-z]/g, ''))} /></label><div className="ligne">{[...mot].map((ch, k) => <span key={k}><Cellule p={braille(ch)} /><b>{ch}</b></span>)}</div><p className="tip">Les accents possèdent leurs propres signes en braille français ; ils sont simplifiés ici.</p><button className="btn main" disabled={!mot} onClick={() => keep({ mot })}>Garder cette création</button></>;
  const check = () => { if (!sameSet(p, cible)) { const d = [1, 2, 3, 4, 5, 6].filter((n) => cible.includes(n) !== p.includes(n)).length; return miss(p.length ? `${d === 1 ? 'Un seul point diffère' : 'Quelques points diffèrent'}. Comparez avec les lettres d’exemple.` : 'Touchez les points qui doivent être en relief.'); } const f = fait + mot[i]; setFait(f); if (i === mot.length - 1) return solve(); info(`« ${mot[i].toUpperCase()} » est bien gravé.`); setI(i + 1); setP([]); };
  return (
    <>
      <div className="modele"><span>Mot à écrire</span><b>{[...mot].map((c, k) => <span key={k} className={k === i ? 'cur' : k < i ? 'ok' : ''}>{c}</span>)}</b></div>
      <div className="ligne">{[...fait].map((ch, k) => <span key={k}><Cellule p={braille(ch)} /><b>{ch}</b></span>)}</div>
      <p className="ask">Formez la lettre « {mot[i]} »</p>
      <Cellule big p={p} set={tog} mark={mark} />
      <Check onClick={check}>Graver cette lettre</Check>
      <div className="table">{(cfg.table as string[]).map((row) => <div key={row}>{[...row].map((ch) => <span key={ch}><Cellule p={braille(ch)} /><b>{ch}</b></span>)}</div>)}</div>
      <p className="tip">{cfg.note}</p>
    </>
  );
}

/* ===== Fable ===== */
interface FableCfg { titre: string; lignes: string[]; trous: { l: number; mot: string; choix: { m: string; why: string }[] }[] }
export function Fable({ cfg, hint, free, init, miss, info, solve, keep }: MechProps) {
  const c = cfg as FableCfg; const [v, setV] = useState<Record<number, string>>({}); const [k, setK] = useState(0); const [text, setText] = useState(init?.text ?? ''); const [rime, setRime] = useState(false);
  useHint(hint, (h) => { if (h === 3) setRime(true); if (h === 4) { setV({ ...v, [k]: c.trous[k].mot }); if (k < c.trous.length - 1) setK(k + 1); } if (h === 5) { setV(Object.fromEntries(c.trous.map((t, i) => [i, t.mot]))); setK(c.trous.length - 1); } });
  if (free) return <><p className="ask">À vous d’écrire : deux vers, une morale, ou une fable entière. La rime est libre.</p><p className="tip">Une idée : quel animal, quel objet de votre maison aurait une leçon à donner ?</p><textarea id="fable" aria-label="Votre fable" rows={8} value={text} onChange={(e) => setText(e.target.value)} placeholder="Un vieux panier dit un jour à la pluie…" /><button className="btn main" disabled={!text.trim()} onClick={() => keep({ text })}>Garder cette création</button></>;
  const t = c.trous[k]; const full = c.trous.every((x, i) => v[i] === x.mot);
  const opts = shuffled([{ m: t.mot, why: '' }, ...t.choix], k * 5 + 3);
  const pick = (m: string) => { const o = opts.find((x) => x.m === m)!; if (o.why) return miss(o.why); setV({ ...v, [k]: m }); setRime(false); info('Le vers retrouve son écho.'); const n = c.trous.findIndex((_, i) => i !== k && !v[i]); if (n >= 0) setK(n); };
  return (
    <>
      <div className="poeme"><h3>{c.titre}</h3>{c.lignes.map((l, i) => { const q = c.trous.findIndex((x) => x.l === i); if (q < 0) return <p key={i}>{l}</p>; const [a, b] = l.split('___'); return <p key={i}>{a}<button className={(q === k && !full ? 'on ' : '') + (v[q] ? 'plein' : '')} aria-label={v[q] ?? `Mot manquant ${q + 1}`} onClick={() => setK(q)}>{v[q] ?? '…………'}</button>{b}</p>; })}</div>
      {full ? <button className="btn main check" onClick={solve}>Écouter la leçon</button> : <><p className="ask">Quel mot convient au sens et à la rime ?{rime && <small> Il finit par « -{t.mot.slice(-3)} ».</small>}</p><Options label="Mots" cols={2} value={v[k] ?? null} set={pick} opts={opts.map((o) => ({ v: o.m, label: o.m }))} /></>}
    </>
  );
}
