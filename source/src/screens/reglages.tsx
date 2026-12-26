import { useState, useSyncExternalStore } from 'react';
import { useStore } from '../core/store';
import { narration } from '../core/narration';
import { defaults, importAll, type Settings } from '../core/save';
import { Confirm, Listen, Top } from '../core/ui';
import { Options } from '../mechanics/kit';
import { LEVELS, PREVUS } from '../content/levels';
import { SOURCES } from '../content/sources';
import { STYLES } from '../content/styles';
import { sauver } from './vie';

export function Reglages() {
  const { p, up, go } = useStore(); const r = p.reglages; const set = (f: Partial<Settings>) => up((x) => ({ ...x, reglages: { ...x.reglages, ...f } })); const [msg, setMsg] = useState('');
  useSyncExternalStore(narration.subscribe, () => narration.voices().length); const vs = narration.voices(); const on = (v: boolean, a: string, b: string, f: (v: boolean) => void, l: string) => <Options label={l} cols={2} value={v ? 1 : 0} set={(n) => f(!!n)} opts={[{ v: 0, label: a }, { v: 1, label: b }]} />;
  return <><Top titre="Réglages" sous="Le musée s’adapte à vous." /><div className="page">
    <h2>Taille du texte</h2><Options label="Taille du texte" cols={2} value={r.taille} set={(taille) => set({ taille })} opts={[{ v: 22, label: 'Normale' }, { v: 26, label: 'Grande' }, { v: 30, label: 'Très grande' }, { v: 34, label: 'La plus grande' }]} />
    <h2>Couleurs</h2><Options label="Thème" cols={3} value={r.theme} set={(theme) => set({ theme })} opts={[{ v: 'auto', label: 'Auto' }, { v: 'clair', label: 'Clair' }, { v: 'sombre', label: 'Sombre' }]} />{on(r.contraste, 'Contraste normal', 'Contraste renforcé', (contraste) => set({ contraste }), 'Contraste')}
    <h2>Mouvements</h2>{on(r.calme, 'Animations douces', 'Sans animation', (calme) => set({ calme }), 'Animations')}
    <h2>Voix</h2><Options label="Vitesse" cols={3} value={r.vitesse} set={(vitesse) => set({ vitesse })} opts={[{ v: 0.7, label: 'Lente' }, { v: 0.9, label: 'Posée' }, { v: 1.1, label: 'Vive' }]} />
    {vs.length > 0 ? <label className="field">Voix française<select id="voix" value={r.voix} onChange={(e) => set({ voix: e.target.value })}><option value="">Voix proposée par l’appareil</option>{vs.map((v) => <option key={v.voiceURI} value={v.name}>{v.name}</option>)}</select></label> : <p className="note">Aucune voix française n’a été signalée par ce navigateur. Essayez le bouton ci-dessous : une autre voix peut être disponible.</p>}<Listen text="Bonjour. Voici la voix qui vous accompagnera dans le musée." />
    <h2>Saisons</h2>{on(r.sud, 'Hémisphère nord', 'Hémisphère sud', (sud) => set({ sud }), 'Hémisphère')}
    <h2>Sauvegarde</h2><p>Vos progrès s’enregistrent tout seuls sur cet appareil.</p><button className="btn" onClick={async () => setMsg(await sauver(p, false))}>Enregistrer une copie complète</button><label className="btn file">Restaurer une copie<input type="file" accept="application/json,.json" onChange={async (e) => { const f = e.target.files?.[0]; e.target.value = ''; if (!f) return; try { const d = await importAll(await f.text()); up(() => d.progres); setMsg(`Copie restaurée, avec ${d.souvenirs} souvenir${d.souvenirs > 1 ? 's' : ''}.`); } catch { setMsg('Ce fichier n’est pas une copie du musée. Rien n’a été changé.'); } }} /></label>{msg && <p className="note" role="status">{msg}</p>}
    <Confirm label="Recommencer la visite" ask="Effacer les découvertes, les créations et les expositions ? Vos souvenirs et vos réglages sont conservés." yes="Oui, recommencer" onYes={() => up((x) => ({ ...defaults(), reglages: x.reglages }))} /><button className="btn" onClick={() => go('propos')}>À propos du musée</button></div></>;
}
export function Propos() {
  return <><Top titre="À propos du musée" /><div className="page"><p className="recit">Un jeu culturel pour découvrir, comprendre, créer et transmettre.</p>
    <h2>Ce que ce jeu n’est pas</h2><p>Ce n’est ni un dispositif médical, ni un test, ni une méthode de prévention ou de traitement d’une maladie. Il ne mesure rien et ne tire aucune conclusion de votre façon de jouer. Les versions proposées servent seulement au confort.</p>
    <h2>Vie privée</h2><p>Aucun compte, aucune publicité, aucun suivi. Progrès et souvenirs restent sur votre appareil. Sous votre contrôle, vous pouvez les copier ou les effacer.</p>
    <h2>Niveaux terminés : {LEVELS.length}</h2><p>{LEVELS.map((l) => l.titre).join(', ')}.</p><h2>Niveaux prévus, non jouables : {PREVUS.length}</h2><p>{PREVUS.map((l) => l.titre).join(', ')}.</p>
    <h2>Images, sons et caractères</h2><ul className="faits simple"><li>Toutes les illustrations et toutes les mélodies sont des créations originales de ce jeu. Aucune œuvre de musée n’est reproduite.</li><li>Extraits de Jean de La Fontaine (1668), domaine public.</li><li>Contours des régions : IGN et INSEE, édition 2018, via france-geojson, simplifiés.</li><li>Caractères Young Serif et Atkinson Hyperlegible Next, licence SIL Open Font.</li></ul>
    <h2>Exactitude</h2><p>Chaque affirmation porte une étiquette : fait documenté, hypothèse, interprétation, tradition, légende, fiction, reconstitution ou spéculation. Une relecture par des historiens et par les communautés concernées reste souhaitable, en particulier pour les Outre-mer et la francophonie.</p>
    <h2>Sources consultées</h2><ul className="sources">{Object.values(SOURCES).filter((s) => s.consulte).map((s) => <li key={s.url}><a href={s.url} target="_blank" rel="noreferrer">{s.nom}</a><small>{s.org}</small></li>)}</ul><h2>Points de départ conseillés</h2><ul className="sources">{Object.values(SOURCES).filter((s) => !s.consulte).map((s) => <li key={s.url}><a href={s.url} target="_blank" rel="noreferrer">{s.nom}</a><small>{s.org}</small></li>)}</ul><p className="tip">{STYLES.length} fiches de styles et de métiers documentées.</p></div></>;
}
