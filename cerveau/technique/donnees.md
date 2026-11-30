---
title: Données
date: 2026-10-30
tags: [rythme, technique]
---

# Données

- Tout est dans `localStorage`, clé `rythme_v4`, sur le téléphone.
- `migrate()` ajoute les nouveaux champs sans casser les anciennes données (ex. `maxes`, `steps`, `progs`).
- Principaux blocs : `work.days` (pointage par jour), `events` (planning), `maxes` (+ historique), `steps`, `wlog` (poids), `pays` (fiches de paie), `proj` (placements), `progs` (programmes perso).
- PDF des fiches de paie : IndexedDB `rythme_files` (clé = id de la fiche).
- **Coffre** (Réglages > Mes données) : copie complète (JSON avec PDF en base64 et archives), copies automatiques dans IndexedDB `rythme_safe` (20 dernières), contrôle des comptes par domaine dans `rythme_check`. Voir [la décision](../decisions/2026-11-30-coffre-donnees.md).
- `archive` : données des modules retirés (jeu, anciens champs), jamais effacées.
- Effacer le site dans Safari efface tout, coffre compris : seule la copie complète dans iCloud protège de ça.
- Seule sortie : le Gist GitHub privé des pas (lecture seule côté app).

Related: [Architecture](architecture.md) · [Règles produit](../regles.md)

Up: [Technique](README.md)
