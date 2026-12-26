import { createRoot } from 'react-dom/client';
import '@fontsource/young-serif/latin-400.css';
import '@fontsource/atkinson-hyperlegible-next/latin-400.css';
import '@fontsource/atkinson-hyperlegible-next/latin-700.css';
import './styles.css';
import { Provider, useStore } from './core/store';
import { Icon } from './core/ui';
import { t } from './core/i18n';
import { LEVEL } from './content/levels';
import { STYLE } from './content/styles';
import { METROPOLE, OUTREMER } from './content/regions';
import { SCENES } from './content/vie';
import { Niveau } from './screens/niveau';
import { Accueil, Atlas, CarteRegions, Galeries, Monde, RegionPage, Registre, SaisonPage, Salle, StylePage } from './screens/visite';
import { Creations, ExpoPage, Expos, Musee } from './screens/musee';
import { Ensemble, MemoirePage, ScenePage, Souvenir, Vie } from './screens/vie';
import { Propos, Reglages } from './screens/reglages';

function Ecran() {
  const { route } = useStore(); const k = route.indexOf('-'); const a = k < 0 ? route : route.slice(0, k), b = k < 0 ? '' : route.slice(k + 1);
  if (a === 'niveau' && LEVEL[b]) return <Niveau key={b} id={b} />;
  if (a === 'salle' && +b >= 1 && +b <= 10) return <Salle n={+b} />;
  if (a === 'region' && [...METROPOLE, ...OUTREMER].some((r) => r.code === b)) return <RegionPage code={b} />;
  if (a === 'style' && STYLE[b]) return <StylePage id={b} />;
  if (a === 'scene' && SCENES.some((s) => s.id === b)) return <ScenePage key={b} id={b} />;
  if (a === 'expo') return <ExpoPage key={b} id={b} />;
  if (a === 'memoire') return <MemoirePage id={b} />;
  if (a === 'souvenir') { const [s, o] = b.split('-'); return <Souvenir key={b} scene={s} objet={o} />; }
  const S: Record<string, () => React.ReactNode> = { atlas: () => <Atlas />, carte: () => <CarteRegions />, monde: () => <Monde />, galeries: () => <Galeries />, registre: () => <Registre />, saison: () => <SaisonPage />, musee: () => <Musee />, 'musee-creations': () => <Creations />, 'musee-expos': () => <Expos />, vie: () => <Vie />, ensemble: () => <Ensemble />, reglages: () => <Reglages />, propos: () => <Propos /> };
  return <>{(S[route] ?? (() => <Accueil />))()}</>;
}
const NAV: [string, string, Parameters<typeof t>[0], RegExp][] = [['accueil', 'porte', 'accueil', /^(accueil|saison)/], ['atlas', 'loupe', 'visiter', /^(atlas|salle|carte|region|galeries|registre|style|monde|propos|niveau)/], ['musee', 'cadre', 'musee', /^(musee|expo)/], ['vie', 'coeur', 'vie', /^(vie|scene|souvenir|ensemble|memoire)/]];
function App() {
  const { route, go, ok } = useStore(); const jeu = route.startsWith('niveau-');
  return <><main>{!ok && <p className="note bandeau" role="status">Cet appareil n’enregistre pas les progrès. Vous pouvez jouer normalement ; pensez à enregistrer une copie depuis les réglages.</p>}<Ecran /></main>
    <nav className={'nav' + (jeu ? ' sous-jeu' : '')} aria-label="Navigation principale">{NAV.map(([r, i, l, re]) => <button key={r} aria-current={re.test(route) ? 'page' : undefined} onClick={() => go(r)}><Icon n={i} />{t(l)}</button>)}</nav></>;
}
createRoot(document.getElementById('root')!).render(<Provider><App /></Provider>);
if (import.meta.env.PROD && import.meta.env.MODE !== 'single' && 'serviceWorker' in navigator && isSecureContext) navigator.serviceWorker.register('./sw.js').catch(() => {});
