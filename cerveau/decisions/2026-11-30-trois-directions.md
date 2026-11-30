---
title: Refonte depuis zéro, trois directions
date: 2026-11-30
tags: [rythme, decision, refonte]
---

# Refonte depuis zéro : trois directions

Statut : **en attente du choix de Paul**. Rien n'est codé dans l'app. Le Cadran (phase 3) est refusé : mêmes composants réorganisés, autres rubriques inchangées.

## Règles
- Page blanche : aucun composant, couleur, police, forme ou navigation actuels. Seules les données restent.
- Toutes les rubriques, réglages compris.
- Une information une seule fois par écran ; moins d'éléments, plus forts ; tout tient sur un écran.
- Pas de barre d'onglets. Pas de jeu. Validation à chaque rubrique.

## Directions
- **Relief** : territoire au trait parcouru dans quatre directions, boussole sous le pouce.
- **Affiche** : texte géant dont la taille est la donnée, ligne de commande en langage courant.
- **Galet** : objets nacrés en 3D, menu à marque sous le pouce.

Conseil : Relief avec la ligne de commande d'Affiche.

## Acquis de la recherche
- Navigation cachée moins trouvée : toujours des destinations visibles ou révélées d'un toucher.
- iOS 26.5 : vibration web seulement si le doigt touche un interrupteur natif.

## Suite du 30/11
- Relief, Affiche, Galet : idées d'usage appréciées, ambiances refusées. Cadrans à gestes : trop originaux à l'usage. Cadran simple : trop pauvre. Rendu « Premium » vectoriel : non retenu.
- **Retenu par Paul** : la scène de particules avec inventaire de chiffres, à pousser en vraie 3D avec beaucoup de statistiques. Prototype « Rythme 3D » (Artifact privé) : un objet par groupe, 157 chiffres, fiche commune, comparaison, épingles, recherche, teintes Sable et Graphite.
- Jeux et films : source d'organisation et d'accessibilité, pas de style. App pro et premium.

## Version 2 de Rythme 3D (30/11)
- Groupes toujours visibles en grille près du pouce (plus d'onglets qui défilent).
- Objets en 84 000 grains éclairés tirés de vrais volumes, porteurs de valeurs (disques réels sur la barre, pièces de 50 €, lingots de 1 000 €, sablier des heures). Curseur de temps : l'objet et les chiffres remontent douze mois. Rotation réservée au corps (face et dos).
- Corps modelé en un seul volume, muscles fondus selon la charge.
- Accueil selon le moment : action, suite, ce qui est à régler, espaces, champ unique. Plus d'âge physio ni de chiffres épinglés.
- Planning complet : Jour, 3 jours, Semaine, Mois, Liste ; déplacer, étirer, conflits, créneaux libres, répétitions, rappels, filtres, saisie en une phrase.

## Mise en ligne du prototype (30/11)
- Page séparée `/rythme/3d/`, à la demande de Paul, valeurs inventées ; l'app `/rythme/` n'est pas touchée. `3d/build.py` l'enveloppe depuis `propositions/rythme-3d.html` (local).
- Les quatre heures en haut de l'accueil, incomprises, sont retirées : l'accueil suit l'heure réelle, l'aperçu des moments est dans Réglages. Le planning suit la date du jour.

## Interface 3D dans l'app (30/11)
- À la demande de Paul (« modifie direct mon app »), l'interface 3D remplace l'accueil et les onglets de l'app, avec ses vraies données. `src/n3.html` (cadre isolé) ne touche jamais au stockage : tout passe par `src/c9.js` (`window.__n3`).
- Une valeur absente s'affiche « — » et n'entre dans aucun calcul ; l'historique vient des 12 derniers mois réels.
- Planning : seuls les champs modifiés d'un événement sont écrits ; nouvelles répétitions (jours ouvrés, chaque mois) et exceptions (`ex`).
- Les saisies détaillées (séances, fiches de paie, placements, immo, pas) restent les écrans de l'app, aux teintes Sable et Graphite, avec « Retour à Rythme ».
- Interface classique : Réglages > Données, profils, imports > Interface 3D > Couper (`prefs.n3 = 0`, anciennes ambiances rendues).

## Rangement (30/11)
- Paul : « le design est super mais la disposition des onglets est trop dure à comprendre ». La règle « pas de barre d'onglets » tombe : barre fixe identique partout, Accueil · Planning · Boulot · Sport · Santé · Argent (Corps et Table disparaissent).
- Un seul niveau de sous-onglets, en haut, cinq au plus. Six chiffres clés par écran, le reste dans « Voir les N chiffres ». Boutons nommés par ce qu'ils font. « + », recherche et réglages toujours en haut à droite.
- Accueil : journée en 3D, action du moment, une carte par domaine, trois « À savoir » tirées des données (`n3Insights` dans c9.js), les infos de fond tournent chaque jour.
- Planning ouvert en vue 3 jours (titres lisibles).

Related: [Proposition précédente](2026-11-30-refonte-proposition.md) · [Coffre](2026-11-30-coffre-donnees.md)

Up: [Décisions](README.md)
