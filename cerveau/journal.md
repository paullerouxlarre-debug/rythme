---
title: Journal des versions
date: 2026-11-03
tags: [rythme, journal]
---

# Journal des versions

Chaque mise en ligne sur GitHub, de la plus récente à la plus ancienne. Le code exact est dans l'historique du dépôt.

| Date | Version | Changement |
|---|---|---|
| 2026-12-01 | [`d57378f`](https://github.com/paullerouxlarre-debug/rythme/commit/d57378f) | Icône **Craie** (choix de Paul) à la place de Domaines |
| 2026-12-01 | [`194d033`](https://github.com/paullerouxlarre-debug/rythme/commit/194d033) | L'app devient **Grain** (logo Domaines) ; tous les réglages dans l'interface 3D : sauvegardes, importations, objectifs, pas, rappels, profils, effacement ; contraste, vibrations, taille Maxi, journal d'usage et chiffres suivis actifs ; import d'heures CSV en UTF-8 corrigé ; 71 contrôles |
| 2026-12-01 | [`bf7fe00`](https://github.com/paullerouxlarre-debug/rythme/commit/bf7fe00) | Confort iPhone (audit `mobile-native`) : fenêtres 3D au-dessus du clavier avec Enregistrer toujours visible, boutons non sélectionnables à l'appui long, heures de pointage à 16 px (plus de zoom), défilement contenu dans les fenêtres, couleurs de lancement sable, Three.js servi en local et gardé en cache. Testé sur Chromium ; à confirmer sur l'iPhone |
| 2026-11-30 | [`7de73de`](https://github.com/paullerouxlarre-debug/rythme/commit/7de73de) | Refonte phase 3 : identité Cadran (graphite et aluminium, accent ambre, chiffres en chasse fixe) ; accueil sur un cadran de 24 h à tourner, bouton à maintenir pour pointer, sons et vibrations discrets ; interrupteur du journal d'usage |
| 2026-11-30 | [`4609bae`](https://github.com/paullerouxlarre-debug/rythme/commit/4609bae) | Refonte phase 2, sans changement visible : construction par Vite (TypeScript, Svelte prêt pour le Cadran), données rangées dans IndexedDB avec miroir local (plus de limite de 5 Mo, retour automatique si le stockage local est effacé), 45 tests automatiques lancés par GitHub à chaque envoi |
| 2026-11-30 | [`42a17ba`](https://github.com/paullerouxlarre-debug/rythme/commit/42a17ba) | Refonte phase 1 : journal d'usage local (écran ou action et heure, jamais le contenu), visible dans Mes données et inclus dans la copie complète ; direction Cadran retenue |
| 2026-11-30 | [`58df1f3`](https://github.com/paullerouxlarre-debug/rythme/commit/58df1f3) | Coffre (Réglages > Mes données) : copie complète avec les PDF des fiches, copies automatiques chaque jour et avant chaque mise à jour, contrôle d'intégrité à l'ouverture, alerte si stockage plein, PDF orphelins récupérables ; données du jeu rangées dans les archives |
| 2026-11-29 | [`9240d8d`](https://github.com/paullerouxlarre-debug/rythme/commit/9240d8d) | Planning v7 : Miroir de la journée (verdict, événements, temps réservé et semaine situés dans ta normale, récap du jour) ; calendrier continu depuis la semaine en cours (semaines à cheval sur deux mois, en-tête de mois collant, jour ouvert sous sa semaine, semaines passées et 3 mois de plus) |
| 2026-11-29 | [`5ec5b86`](https://github.com/paullerouxlarre-debug/rythme/commit/5ec5b86) | Bandeau du haut en voile givré couleur du fond (plus de bloc saturé) ; Planning : jour choisi, jour courant et plage aux couleurs de l'ambiance, types d'événements aux couleurs Apple, légende limitée aux types du mois |
| 2026-11-29 | [`a9efd50`](https://github.com/paullerouxlarre-debug/rythme/commit/a9efd50) | Placements : import du relevé personnalisé Revolut (PDF) — achats d'actions et d'ETF moins les ventes, Robo-Advisor regroupé, cryptos à leur valeur au relevé ; tout reste dans le téléphone |
| 2026-11-29 | [`71474c6`](https://github.com/paullerouxlarre-debug/rythme/commit/71474c6) | UX v6 : 10 conseils UX (pulsation, vues qui grandissent, flou, rebond élastique, masque, point focal, moins d'animation sur les vues fréquentes, cibles de 44 px, Réglages regroupés, réponse immédiate) ; audit de 15 vues, textes à 12 px minimum, Fil corrigé |
| 2026-11-29 | [`3e07ef5`](https://github.com/paullerouxlarre-debug/rythme/commit/3e07ef5) | Miroir dans Sport (semaine vs tes 8 précédentes au même jour), Nutrition (poids dans ta plage, selon l'objectif) et Argent (revenus vs tes 12 mois) ; bouton « Écouter » retiré |
| 2026-11-29 | [`6d4947b`](https://github.com/paullerouxlarre-debug/rythme/commit/6d4947b) | Aujourd'hui v5 : Miroir (verdict en mots, chaque chiffre situé dans ta normale des 4 semaines), Fil (journée sur une ligne du temps avec « maintenant »), blocs réordonnés selon le moment |
| 2026-11-29 | [`1441684`](https://github.com/paullerouxlarre-debug/rythme/commit/1441684) | Confort : taille du texte en 4 crans, contraste renforcé (panneaux opaques), réduire les animations, lumière douce le soir (21 h–6 h), bouton « Écouter » qui lit le résumé de la journée |
| 2026-11-05 | [`3289fe1`](https://github.com/paullerouxlarre-debug/rythme/commit/3289fe1) | Pas : la course est isolée dans les pas Santé (iPhone porté en courant) ; seule la marche compte dans l'objectif sport ; graphique marche / course |
| 2026-11-05 | [`33bc6fa`](https://github.com/paullerouxlarre-debug/rythme/commit/33bc6fa) | Pas : stats détaillées (moyennes, meilleur jour, série, distance), pas des courses ajoutés au total, synchro auto affichée ; graphiques sans chevauchement entre valeurs et ligne d'objectif, total lisible dans l'anneau |
| 2026-11-05 | [`658db12`](https://github.com/paullerouxlarre-debug/rythme/commit/658db12) | Planning façon Outlook : appui long + glisser sur plusieurs jours, saisie rapide par puces, raccourcis, modifier/dupliquer un événement, balayage entre les mois |
| 2026-11-03 | [`cddaf60`](https://github.com/paullerouxlarre-debug/rythme/commit/cddaf60) | 84 exercices de musculation (curl barre EZ, développé haltères, élévations latérales poulie…), liste rangée par groupe musculaire |
| 2026-11-03 | [`dfa4b1a`](https://github.com/paullerouxlarre-debug/rythme/commit/dfa4b1a) | Icône « Aube » en glyphe sur noir ; barre d'état de la couleur de chaque ambiance, assombrie quand une fenêtre est ouverte |
| 2026-11-03 | [`3fd3b01`](https://github.com/paullerouxlarre-debug/rythme/commit/3fd3b01) | Corrections iPhone : plus de bande claire en haut, contenu masqué sous la barre d'onglets, libellé « Aujourd'hui » dans sa pastille |
| 2026-11-03 | [`aec6956`](https://github.com/paullerouxlarre-debug/rythme/commit/aec6956) | Modifier une journée : brouillon, bouton « Journée complète » qui préremplit, puis Valider ; plus de bouton sur la carte du jour |
| 2026-11-03 | [`f7167a3`](https://github.com/paullerouxlarre-debug/rythme/commit/f7167a3) | iPhone 15 Pro : l'app passe sous la Dynamic Island avec une bande lisible ; bulles de confirmation à la largeur du texte |
| 2026-11-03 | [`9e809c5`](https://github.com/paullerouxlarre-debug/rythme/commit/9e809c5) | Nouveau logo « Aube » (soleil levant, trois vagues de verre) |
| 2026-11-03 | [`fce7f6d`](https://github.com/paullerouxlarre-debug/rythme/commit/fce7f6d) | Animations façon Apple : cartes qui entrent en cascade, anneaux et barres qui se remplissent, chiffres qui défilent, pastille d'onglet qui glisse, appuis en ressort, onde au pointage |
| 2026-11-03 | [`27c9694`](https://github.com/paullerouxlarre-debug/rythme/commit/27c9694) | Style verre liquide : panneaux translucides, barre d'onglets flottante, 6 ambiances (Lilas, Aube, Lagon, Brume, Minuit, Forêt) au choix dans Réglages |
| 2026-11-03 | [`bc648b8`](https://github.com/paullerouxlarre-debug/rythme/commit/bc648b8) | Refonte v3 : jeu supprimé, palette accessible (une couleur par domaine), police système, logo, plus d'animation d'ouverture, onglets Aujourd'hui / Sport / Argent, pas actualisés depuis leur carte |
| 2026-11-03 | [`18f9b3c`](https://github.com/paullerouxlarre-debug/rythme/commit/18f9b3c) | Boulot : bouton Journée complète (7 h 48), départ conseillé, stats détaillées (solde, mois, pauses, jours de la semaine) |
| 2026-10-30 | [`8261662`](https://github.com/paullerouxlarre-debug/rythme/commit/8261662) | Pointage : visible seulement pendant les créneaux des jours travaillés |
| 2026-10-30 | [`55ca898`](https://github.com/paullerouxlarre-debug/rythme/commit/55ca898) | Analyse fondée uniquement sur les max ; âge physiologique par rang d'âge |
| 2026-10-30 | [`64e4b29`](https://github.com/paullerouxlarre-debug/rythme/commit/64e4b29) | Max : les valeurs vides ne comptent plus |
| 2026-10-30 | [`7e044b4`](https://github.com/paullerouxlarre-debug/rythme/commit/7e044b4) | Muscle : onglet Max, analyses et programmes modifiables |
| 2026-10-30 | [`a41d826`](https://github.com/paullerouxlarre-debug/rythme/commit/a41d826) | Séances en programmes prédéfinis, pas dans l'objectif sport, suivi du poids |
| 2026-10-30 | [`bbe63a0`](https://github.com/paullerouxlarre-debug/rythme/commit/bbe63a0) | Mode portrait : écran « Tourne ton téléphone » en paysage |
| 2026-10-30 | [`7952ca5`](https://github.com/paullerouxlarre-debug/rythme/commit/7952ca5) | Pas : synchronisation automatique via un Gist GitHub |
| 2026-10-30 | [`fc82456`](https://github.com/paullerouxlarre-debug/rythme/commit/fc82456) | Pas de l'app Santé dans Ma journée |
| 2026-10-30 | [`a1a2649`](https://github.com/paullerouxlarre-debug/rythme/commit/a1a2649) | Masque les barres de défilement |
| 2026-10-30 | [`20196ca`](https://github.com/paullerouxlarre-debug/rythme/commit/20196ca) | Comportement d'app native et rappels via le Calendrier |
| 2026-10-30 | [`8ac9113`](https://github.com/paullerouxlarre-debug/rythme/commit/8ac9113) | Champs de saisie corrigés et congés de la feuille de temps dans le planning |
| 2026-10-30 | [`3b398a8`](https://github.com/paullerouxlarre-debug/rythme/commit/3b398a8) | Placements : saisie en montants, pourcentages calculés |
| 2026-10-30 | [`d1c277b`](https://github.com/paullerouxlarre-debug/rythme/commit/d1c277b) | Fiches de paie : lecture automatique et statistiques |
| 2026-10-29 | [`8c05dfb`](https://github.com/paullerouxlarre-debug/rythme/commit/8c05dfb) | Mises à jour immédiates sur l'iPhone |
| 2026-10-29 | [`613db2b`](https://github.com/paullerouxlarre-debug/rythme/commit/613db2b) | Palette chaude façon Claude et logo redessiné |
| 2026-10-29 | [`c09cdfc`](https://github.com/paullerouxlarre-debug/rythme/commit/c09cdfc) | Nouveau logo et « Mes max » : niveau comparé à plusieurs populations |
| 2026-10-29 | [`883c9f2`](https://github.com/paullerouxlarre-debug/rythme/commit/883c9f2) | Calculateur de course : saisie sans « : » |
| 2026-10-27 | [`13a2f21`](https://github.com/paullerouxlarre-debug/rythme/commit/13a2f21) | Ouverture sur Ma journée et rappel de pointage aux heures habituelles |
| 2026-10-27 | [`437519c`](https://github.com/paullerouxlarre-debug/rythme/commit/437519c) | Import Excel : prend en charge la feuille de pointage |
| 2026-10-27 | [`93334c0`](https://github.com/paullerouxlarre-debug/rythme/commit/93334c0) | Refonte esthétique : direction tracker pro |
| 2026-10-27 | [`3153ab1`](https://github.com/paullerouxlarre-debug/rythme/commit/3153ab1) | Rythme : app installable (PWA) |

Related: [Idées](idees.md) · [Déploiement](technique/deploiement.md)

Up: [Accueil](README.md)
