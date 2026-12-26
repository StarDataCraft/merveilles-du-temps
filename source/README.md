# Les Merveilles du Temps

Jeu culturel en français : 32 niveaux jouables en trois versions, 23 mécaniques, un atlas de dix époques, une carte des régions, un musée personnel et un espace de souvenirs. Tout fonctionne dans le navigateur, sans compte, sans serveur et sans intelligence artificielle.

## Démarrer

Node 20 ou plus récent.

```bash
npm install
npm run dev            # développement
npm test               # tests des règles, des contenus et de la sauvegarde
npm run build          # site statique + version installable, dans dist/
npm run build:single   # un seul fichier HTML autonome, dans dist-single/
```

Mise en ligne : `docs/DEPLOIEMENT.md`. Tests : `docs/TESTS.md`. Niveaux : `docs/NIVEAUX.md`. Suite : `docs/FEUILLE-DE-ROUTE.md`.

## Où se trouve chaque module

| Module demandé | Fichier |
|---|---|
| HistoricalAtlas | `src/content/epoques.ts`, `src/screens/visite.tsx` |
| RegionalAtlas, FrancophoneAtlas | `src/content/regions.ts`, `mapPaths.ts` |
| FrenchArtStyleRegistry | `src/content/styles.ts` |
| CulturalContentRegistry | `src/content/levels.ts`, `vie.ts`, `sources.ts` |
| ScientificExperimentEngine | `src/mechanics/labo.tsx` |
| LevelEngine | `src/screens/niveau.tsx`, `src/mechanics/index.tsx` |
| ProgressiveHintEngine, AdaptiveDifficultyEngine | `src/core/engines.ts` |
| NarrationEngine | `src/core/narration.ts` |
| AccessibilitySettings | `src/screens/reglages.tsx`, `src/styles.css` |
| PersonalMemoryMuseum | `src/screens/vie.tsx`, `src/art/scenes.tsx` |
| MuseumCurator | `src/screens/musee.tsx` |
| AssetLicenseRegistry | `droits` et `restrictions` dans `styles.ts`, écran « À propos », dossier `licences/` |
| SaveAndRestore | `src/core/save.ts` |
| LocalizationEngine | `src/core/i18n.ts` |

Les règles de chaque jeu (`src/mechanics/logic.ts`) ne dépendent pas de l'affichage. Les textes culturels (`src/content/`) ne contiennent pas de code d'affichage.

## Ajouter un niveau

1. Ajouter une entrée dans `src/content/levels.ts` : récit, objectif, règles, cinq indices, découvertes étiquetées, objet, sources, et une configuration pour chacune des trois versions.
2. Dessiner son objet dans `src/art/objets.tsx`.
3. Lancer `python3 scripts/typographie.py` (espaces insécables), puis `npm test` : les tests vérifient que la solution est valable et que le niveau ne commence pas résolu.

Nouvelle mécanique : écrire ses règles dans `logic.ts`, son composant dans `src/mechanics/`, puis l'inscrire dans `src/mechanics/index.tsx`.

## Ajouter une langue

`addLocale()` accepte un dictionnaire pour les libellés communs. Une partie des textes d'interface se trouve encore dans les écrans, et tout le contenu culturel est en français : une traduction complète demande d'extraire ces textes, ce qui figure dans la feuille de route.

## Droits

- Illustrations, mélodies synthétisées et textes : créations originales du projet.
- Extraits de La Fontaine (1668) : domaine public.
- Contours régionaux : IGN Admin Express COG et INSEE, 2018, via `gregoiredavid/france-geojson`, simplifiés.
- Polices Young Serif et Atkinson Hyperlegible Next : licence SIL Open Font, textes dans `licences/`.
- React : licence MIT.
