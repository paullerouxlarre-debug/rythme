---
title: Dix conseils UX et contrôle des éléments
date: 2026-11-29
tags: [rythme, decision]
---

# Dix conseils UX et contrôle des éléments

## Décision
Paul a demandé d'appliquer les 10 conseils d'une vidéo Instagram de Matteo Courquin (« 10 conseils UX qui changent tout », 28/11/2026) et de contrôler que chaque élément est à sa place.

1. **Pulsation pour confirmer** : le bouton touché pulse une fois après l'action (enregistrer, pointer, interrupteurs).
2. **Agrandir au lieu de remplacer** : un outil Argent, le calcul de course ou un jour du planning grandit jusqu'à la nouvelle vue (View Transitions). Pas pour les Réglages : la feuille monte déjà, et la transition y coûtait 900 ms.
3. **Changer d'icône avec un flou** : pastilles, segments, boutons + / × et icônes d'onglet changent d'état avec un léger flou.
4. **Effet élastique au bout** : tirer au-delà du haut ou du bas de la page fait un rebond doux. Remplace la règle « pas de rebond ».
5. **Révéler avec un masque** : les grandes cartes (Miroir, résumé, Fil) se dévoilent de haut en bas.
6. **Un seul point focal** : le fond se floute et se désature sous les fenêtres de confirmation.
7. **Fréquent = moins d'animation** : l'entrée complète ne joue que la première fois qu'on ouvre une vue ; ensuite, retour quasi instantané.
8. **Loi de Fitts** : toutes les cibles font au moins 44 px (zones de toucher élargies pour les interrupteurs et les blocs du Fil).
9. **Loi de Hick** : Réglages regroupés, de 11 sections à 6 blocs (« Imports et synchronisation », « Rappels et installation », « Effacer les données » repliés).
10. **Seuil de Doherty** : réaction au doigt sans délai (`touch-action: manipulation`, appui à 60 ms) ; vues mesurées entre 18 et 50 ms.

## Contrôle
Audit automatique de 15 vues à 390 px : dépassements, textes coupés, chevauchements, cibles < 44 px, textes < 12 px. Corrigé : 6 textes sous 12 px, une quinzaine de cibles trop petites, le Fil (blocs fins écrasés, demi-largeur généralisée, « maintenant » absent après 21 h).

Related: [Règles produit](../regles.md) · [Aujourd'hui v5](2026-11-29-miroir-fil-moments.md)

Up: [Décisions](README.md)
