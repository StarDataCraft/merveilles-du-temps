export type Mode = 'promenade' | 'exploration' | 'approfondie';
export const MODES: { id: Mode; nom: string; texte: string }[] = [
  { id: 'promenade', nom: 'Promenade tranquille', texte: 'Moins d’éléments, consignes courtes.' },
  { id: 'exploration', nom: 'Exploration attentive', texte: 'La version équilibrée.' },
  { id: 'approfondie', nom: 'Découverte approfondie', texte: 'Des relations plus riches à explorer.' },
];

/** Statut d'une affirmation culturelle : chaque texte du musée porte l'un de ces statuts. */
export type Nature = 'fait' | 'hypothese' | 'interpretation' | 'tradition' | 'legende' | 'fiction' | 'reconstitution' | 'speculation';
export const NATURES: Record<Nature, string> = {
  fait: 'Fait documenté', hypothese: 'Hypothèse scientifique', interpretation: 'Interprétation historique', tradition: 'Tradition',
  legende: 'Légende', fiction: 'Récit fictif', reconstitution: 'Reconstitution artistique', speculation: 'Scénario spéculatif',
};

export type Skill = 'attention' | 'mémoire visuelle' | 'mémoire auditive' | 'mémoire de travail' | 'mémoire sémantique' | 'orientation spatiale'
  | 'planification' | 'logique' | 'langage' | 'créativité' | 'flexibilité' | 'résolution de problèmes' | 'réflexion';

export type GalleryId = 'mathematiques' | 'sciences' | 'inventions' | 'idees' | 'lettres' | 'arts';
export type CollectionKind = 'Tableaux et parois' | 'Manuscrits et livres' | 'Textiles' | 'Céramique et verre' | 'Architectures' | 'Instruments et machines' | 'Objets' | 'Idées et paroles';

export interface Level {
  id: string;
  titre: string;
  epoque: number; // 1 à 10
  galeries: GalleryId[];
  region?: string; // code de région
  styles: string[]; // identifiants du FrenchArtStyleRegistry
  mecanique: string;
  capacites: Skill[];
  recit: string; // situation narrative (fiction)
  objectif: string;
  regles: string[];
  indices: [string, string, string, string, string]; // les cinq niveaux d'aide
  decouverte: { t: string; n: Nature }[];
  objet: { nom: string; genre: CollectionKind; note: string };
  sources: string[];
  libre?: string; // intitulé de l'atelier libre, s'il existe
  cfg: Record<Mode, any>;
}

export interface Creation { id: string; levelId: string; titre: string; params: any; date: string }
export interface Expo { id: string; titre: string; texte: string; pieces: string[] } // "o:levelId" | "c:creationId" | "m:memoryId"

export interface MechProps {
  level: Level;
  cfg: any;
  mode: Mode;
  hint: number; // 0 à 5
  free: boolean; // atelier libre, sans condition d'échec
  init?: any;
  miss: (msg: string) => void; // tentative à revoir
  info: (msg: string) => void; // observation neutre
  solve: () => void;
  keep: (params: any) => void; // conserver une création
}
