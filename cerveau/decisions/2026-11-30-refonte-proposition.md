---
title: Refonte de Rythme, proposition (étapes 1 à 5)
date: 2026-11-30
tags: [rythme, decision, refonte]
---

# Refonte de Rythme : proposition

Statut : **direction C · Cadran choisie par Paul le 30/11**. Phase 1 lancée (Paul avait choisi la direction sans répondre sur le journal ; interrupteur ajouté ensuite) : journal d'usage local (clé `rythme_usage`, heure + nom d'écran ou d'action, jamais le contenu, 6 000 entrées max, inclus dans la copie complète). Phase 2 faite le 30/11 avec l'accord de Paul (« je te laisse en autonomie ») : Vite + TypeScript + Svelte 5 installés, données dans IndexedDB, 45 tests verts (écrans identiques au pixel, copie complète identique avant/après). Choix : les vues actuelles restent en JavaScript et seront remplacées par des composants Svelte pendant la phase 3, plutôt que réécrites deux fois. Page complète avec maquettes : Artifact privé « Refonte de Rythme » (retirée du dépôt public le 30/11).

Phase 3 faite le 30/11 : thèmes `alu` et `cadran`, cadran d'accueil Svelte (`app/src/ui/Cadran.svelte`), retours sonores et vibration (`app/src/feedback.ts`). Les autres onglets prennent la palette, leur redessin est en phase 5. Les fiches de paie perdues restent à diagnostiquer sur l'iPhone.

## Usage (hypothèses, faute de journal d'usage)
- Les 42 versions du 27/10 au 30/11 touchent surtout Sport/pas/max (12), apparence et confort (11), Boulot/pointage (6), Planning (4), Argent (4), Nutrition/poids (2).
- Rendez-vous réguliers : pointage à 7 h, 12 h, 13 h, 17 h en semaine ; pas chaque jour ; fiches et Revolut une fois par mois.
- En avant : boulot, journée, mouvement. Rangé dans Outils : placements, simulateurs, calcul de course, imports. Disparaît (données archivées) : profils multiples, choix entre six ambiances, statistiques en tableaux.

## Trois directions
- **A · Ciel** : le fond est le ciel du moment, la journée posée sur la course du soleil. Conseillée, avec les phrases de B.
- **B · Carnet** : la journée écrite comme une page, chiffres soulignés qui s'ouvrent, pages qu'on tourne.
- **C · Cadran** : cadran de 24 h, molette pour voyager dans le temps, chasse fixe.

## Innovations
Accueil qui suit le moment de la journée ; capture par une phrase ; domaines reliés (fiche de paie comparée aux heures pointées, séance → nutrition) ; revue du dimanche ; contexte d'un moment ; visualisations vivantes ; pointage par Toucher le dos (Raccourcis).

## Technique
Rester PWA gratuite sur GitHub Pages ; reconstruire en Svelte 5 + Vite + TypeScript, données dans IndexedDB (Dexie), View Transitions, Web Audio, tests et mise en ligne par GitHub Actions. Natif écarté : gratuit seulement 7 jours par installation. Lovable et outils sans code écartés : données hors du téléphone. Limite : pas de vibration libre dans Safari iOS (piste : interrupteur natif iOS 18).

## Plan
0 Coffre (fait) · 1 Journal d'usage 2 semaines + choix de direction · 2 Fondations invisibles · 3 Identité · 4 Aujourd'hui vivant · 5 Domaines · 6 Liens et revue. Copie complète avant chaque phase, validation de Paul après.

Related: [Coffre des données](2026-11-30-coffre-donnees.md) · [Vision](../vision.md)

Up: [Décisions](README.md)
