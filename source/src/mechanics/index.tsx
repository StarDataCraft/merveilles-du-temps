import type { ComponentType } from 'react';
import type { Creation, MechProps } from '../core/types';
import { LEVEL } from '../content/levels';
import { COMMISSION_ART } from '../art/commissions';
import { River } from '../art/landscape';
import { MosaicArt, Restore, RosaceArt } from './restore';
import { Lampe } from './lampe';
import { Aqueduc } from './aqueduc';
import { Voutes } from './voutes';
import { Commission } from './commission';
import { Ordre, Strip } from './ordre';
import { Carillon, Portee } from './carillon';
import { Braille, Cellule, Epreuve, Fable, Typographe } from './lettres';
import { Jardin, JardinCreole, Perspective, Place } from './jardins';
import { Cabinet, Cassini, Dots, Engrenages, Jacquard, Pascaline, Points, PURES, Robot, Tissu, jacRows } from './machines';
import { Labo } from './labo';
import { Dialogue } from './dialogue';
import { braille, optical } from './logic';

/** LevelEngine : ajouter une mécanique = l'inscrire ici ; ajouter un niveau = une entrée dans content/levels.ts. */
export const MECHANICS: Record<string, ComponentType<MechProps>> = { lampe: Lampe, labo: Labo, mosaique: Restore, rosace: Restore, aqueduc: Aqueduc, commission: Commission, voutes: Voutes, ordre: Ordre, carillon: Carillon, typographe: Typographe, place: Place, jardin: Jardin, pascaline: Pascaline, fable: Fable, cabinet: Cabinet, engrenages: Engrenages, cassini: Cassini, dialogue: Dialogue, points: Points, jacquard: Jacquard, braille: Braille, creole: JardinCreole, robot: Robot };

export function CreationArt({ c }: { c: Creation }) {
  const p = c.params, m = LEVEL[c.levelId]?.mecanique;
  try {
    if (m === 'commission') return <div className="cart">{COMMISSION_ART[c.levelId](p)}</div>;
    if (m === 'rosace') return <div className="cart"><RosaceArt cfg={p.cfg} placed={p.placed} light /></div>;
    if (m === 'mosaique') return <div className="cart"><MosaicArt quarter={p.cfg.quarter} gaps={null} placed={p.placed} /></div>;
    if (m === 'jardin') return <div className="cart"><Perspective g={p.g} /></div>;
    if (m === 'ordre') return p.order ? <Strip genre="cinema" ids={p.order} /> : <div className="cart"><River h={p.h} t={p.t} touches id={'c' + c.id} /></div>;
    if (m === 'jacquard') return <div className="cart carre"><Tissu rows={jacRows(p.cards, p)} /></div>;
    if (m === 'points') return <div className="cart carre"><Dots a={PURES[p.a][1]} b={PURES[p.b][1]} k={p.k} mix={optical(PURES[p.a][1], PURES[p.b][1], p.k)} /></div>;
    if (m === 'carillon') return <Portee notes={p.notes} n={6} />;
    if (m === 'typographe') return <Epreuve text={p.text} />;
    if (m === 'braille') return <div className="ligne">{[...p.mot].map((ch: string, k: number) => <span key={k}><Cellule p={braille(ch)} /><b>{ch}</b></span>)}</div>;
    if (p.text) return <blockquote className="ecrit">{p.text}</blockquote>;
  } catch { /* création d'une ancienne version */ }
  return <p className="note">Cette création ne peut pas être affichée.</p>;
}
