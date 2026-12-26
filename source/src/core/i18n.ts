/** LocalizationEngine : les libellés communs passent par t(). Ajouter une langue = ajouter un dictionnaire et un dossier de contenu. */
export const fr = {
  accueil: 'Accueil', visiter: 'Visiter', musee: 'Musée', vie: 'Ma vie', reglages: 'Réglages', retour: 'Retour', aide: 'Aide', ecouter: 'Écouter', pause: 'Pause', reprendre: 'Reprendre',
  arreter: 'Arrêter', repeter: 'Répéter', verifier: 'Vérifier', continuer: 'Continuer', passer: 'Passer', commencer: 'Commencer', entrer: 'Entrer dans la salle', garder: 'Garder cette création', effacer: 'Effacer',
} as const;
export type Key = keyof typeof fr;
const dicts: Record<string, Partial<Record<Key, string>>> = { fr };
let locale = 'fr';
export const setLocale = (l: string) => { if (dicts[l]) locale = l; };
export const addLocale = (l: string, d: Partial<Record<Key, string>>) => { dicts[l] = d; };
export const t = (k: Key): string => dicts[locale]?.[k] ?? fr[k];
