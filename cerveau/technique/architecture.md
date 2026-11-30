---
title: Architecture
date: 2026-10-30
tags: [rythme, technique]
---

# Architecture

## Une seule page HTML, construite par Vite (depuis le 30/11)
L'app reste **un fichier HTML autonome** servi comme PWA. Depuis la phase 2 de la refonte, la construction passe par **Vite** (`app/vite.config.ts`) : `src/b0.html` donne la page, les `src/c*.js` sont assemblés dans l'ordre en un module (`virtual:legacy`), puis `app/src/main.ts` charge les données avant de lancer l'app. `python3 src/build.py` reste la commande (elle appelle `npm run build`).

| Dossier | Rôle |
|---|---|
| `app/src/store.ts` | Socle des données : IndexedDB `rythme_db` + miroir localStorage, choix de la copie la plus récente au démarrage |
| `app/src/main.ts` | Démarrage : données d'abord, puis l'app |
| `app/src/ui/` | Futurs écrans Cadran en composants **Svelte 5** (phase 3), qui remplaceront les vues de `src/c*.js` |
| `app/finish.mjs` | Produit `index.html` (PWA) et `dist/rythme.html` (artifact), change le numéro de cache de `sw.js` |
| `tests/run.mjs` | Tests Playwright (données, écrans, compatibilité) ; lancés aussi par GitHub Actions à chaque envoi |

| Fichier | Rôle |
|---|---|
| `b0.html` | Squelette HTML et tout le CSS (design système v3, réécrit le 03/11) |
| `icon.svg` | Logo source ; les `icon-*.png` en sont rendus |
| `c1.js` | État `ui`, couleurs, `migrate()` des données, numéro de version |
| `c2.js` | Dates, import Excel des heures, congés, créneaux de pointage |
| `c3.js` | Toast, icônes au trait, boucle `gLive` (pointage en direct) |
| `c4.js` / `c4b.js` | Ma journée, carte Boulot, pas, synchro Gist, fenêtre de pointage |
| `c5.js` / `c5b.js` | Tendance : placements, fiches de paie |
| `c6.js` | Muscle (séances, programmes), Nutrition, poids |
| `c6b.js` | Comportement natif, gestes, défilement, partage |
| `c6c.js` | Max, analyse, âge physiologique, padel |
| `c7.js` | Tous les gestionnaires d'actions (`data-act`) |
| `n3.html` / `c9.js` | Interface 3D (cadre isolé) et son pont vers les données |
| `c8b.js` | Mes données (coffre), journal d'usage |
| `vendor/` | Three.js 0.149.0 servi en local ; `sw.js` le garde en cache. Changer de version = nouveau nom de fichier dans `c9.js` et `sw.js` |

## Conventions
- Délégation d'événements via `data-act` / `data-id` ; `render()` réécrit `#main`.
- Fenêtres : `showModal(html)` / `closeConfirm()` (pas d'`alert` natif, interdit dans l'artifact).
- `app/finish.mjs` injecte le manifeste PWA, le service worker ; `vite.config.ts` remplace `__BUILD__` par la date de version.
- Ajouter un fichier `src/c*.js` : l'inscrire dans `LEGACY` de `app/vite.config.ts`.

Related: [Données](donnees.md) · [Déploiement](deploiement.md)

Up: [Technique](README.md)
