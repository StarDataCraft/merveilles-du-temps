# Résultats des tests, 26 décembre 2026

Environnement : Chromium sans écran, sous Linux. Relancer : `npm test`, puis `npm run build && npm run build:single`, puis les trois scripts Python de `e2e/` (ils demandent Playwright).

| Vérification | Script | Résultat |
|---|---|---|
| Règles, solutions, contenus, sauvegarde | `npm test` | 41 tests réussis sur 41 |
| Les 32 niveaux, dans toutes leurs versions, avec les cinq aides puis la validation normale | `e2e/niveaux.py` | 92 parcours réussis sur 92 |
| Progrès conservés après actualisation | `e2e/niveaux.py` | 32 niveaux retrouvés |
| Aucun débordement à 360 px (texte 22 et 34 px) et à 768 px, sur 52 écrans | `e2e/largeur.py` | 0 débordement |
| 16 ateliers libres, exposition, clavier, micro simulé, photo, dessin, exportation, restauration, stockage refusé, hors connexion | `e2e/fonctions.py` | 18 vérifications réussies sur 18 |
| Ouverture avec un processeur ralenti six fois, fichier local | mesure ponctuelle | 0,7 seconde |

## Défaut trouvé et corrigé
« Le clocher et les deux collines », version tranquille : le pas de 10° ne permettait pas de viser le clocher. Un test empêche désormais ce cas.

## Ce qui n'a pas été vérifié
- iPhone, Android, tablettes et Safari ou Firefox réels. Safari n'a pas pu être installé dans l'environnement de test.
- Le micro réel et la qualité des voix françaises : aucune voix n'était installée. Seul le message d'absence de voix a été vérifié.
- Les lecteurs d'écran (VoiceOver, TalkBack).
- Le réseau de Chine continentale ou d'un autre pays.
- L'usage par des personnes âgées ou des enfants.
- La relecture scientifique des textes. Les principaux faits de plusieurs niveaux ont été recoupés en ligne ; les autres textes viennent de connaissances générales. L'écran « À propos » distingue les pages consultées des simples points de départ conseillés.

## Site en ligne
Le 26 décembre 2026, un niveau a été terminé et enregistré sur l'adresse GitHub Pages, dans le navigateur intégré d'un ordinateur. Des voix françaises y étaient présentes ; leur rendu n'a pas été écouté.
