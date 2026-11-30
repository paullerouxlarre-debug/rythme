---
title: Données
date: 2026-10-30
tags: [rythme, technique]
---

# Données

- Depuis le 30/11 : la référence est **IndexedDB** `rythme_db` (clé `R`, avec l'heure d'écriture) ; `localStorage` `rythme_v4` en reste le miroir, avec `rythme_saved_at` et l'empreinte `rythme_saved_sig`. Au démarrage, `app/src/store.ts` prend la plus récente ; si localStorage a été modifié par une ancienne version (empreinte différente), c'est lui qui gagne. Plus de limite de 5 Mo. Attention : IndexedDB couvre un localStorage plein ou abîmé, mais un nettoyage du site par Safari efface **les deux** ; seule la copie complète hors de l'app protège de ça.
- `migrate()` ajoute les nouveaux champs sans casser les anciennes données (ex. `maxes`, `steps`, `progs`).
- Principaux blocs : `work.days` (pointage par jour), `events` (planning), `maxes` (+ historique), `steps`, `wlog` (poids), `pays` (fiches de paie), `proj` (placements), `progs` (programmes perso).
- PDF des fiches de paie : IndexedDB `rythme_files` (clé = id de la fiche).
- **Coffre** (Réglages > Mes données) : copie complète (JSON avec PDF en base64 et archives), copies automatiques dans IndexedDB `rythme_safe` (20 dernières), contrôle des comptes par domaine dans `rythme_check`. Voir [la décision](../decisions/2026-11-30-coffre-donnees.md).
- `archive` : données des modules retirés (jeu, anciens champs), jamais effacées.
- Effacer le site dans Safari efface tout, coffre compris : seule la copie complète dans iCloud protège de ça.
- Seule sortie : le Gist GitHub privé des pas (lecture seule côté app).

Related: [Architecture](architecture.md) · [Règles produit](../regles.md)

Up: [Technique](README.md)
