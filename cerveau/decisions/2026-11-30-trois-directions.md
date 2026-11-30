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

Related: [Proposition précédente](2026-11-30-refonte-proposition.md) · [Coffre](2026-11-30-coffre-donnees.md)

Up: [Décisions](README.md)
