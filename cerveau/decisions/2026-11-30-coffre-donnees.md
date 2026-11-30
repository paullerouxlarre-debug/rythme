---
title: Coffre des données (étape 0 de la refonte)
date: 2026-11-30
tags: [rythme, decision, donnees]
---

# Coffre des données

## Contexte
Paul ne retrouvait plus ses fiches de paie. L'audit du code (30/11) montre que la clé `rythme_v4` et la base `rythme_files` n'ont jamais changé de nom et qu'aucune migration ne touche `pays`. La perte ne vient donc pas d'une mise à jour qui aurait cassé la lecture. Les causes possibles :
- **Deux rangements séparés** : les chiffres des fiches sont dans `localStorage`, les PDF dans IndexedDB (`rythme_files`). L'ancienne « copie » n'emportait que `localStorage` : une restauration ramenait les fiches sans leurs PDF.
- **Deux apps séparées** : l'Artifact Claude et l'app iPhone (GitHub Pages) ont chacune leur stockage. Des fiches ajoutées dans l'une n'existent pas dans l'autre.
- **Profils** : les fiches sont rangées par profil.
- **Nettoyage par Safari** : s'il a été utilisé dans un onglet Safari (pas l'app de l'écran d'accueil), iOS efface le stockage d'un site après 7 jours sans visite.
- **Stockage plein** : `save()` avalait l'erreur sans rien dire, donc des ajouts pouvaient ne jamais être enregistrés.
- **Restauration ou effacement** : remplaçaient tout sans copie préalable.

## Décision
- **Copie complète** : un seul fichier JSON (`rythme-copie-AAAA-MM-JJ.json`) avec tous les profils, les PDF en base64 et les archives. Sur l'iPhone, Enregistrer dans Fichiers > iCloud Drive (gratuit). La restauration remet aussi les PDF.
- **Copies automatiques** : dans une base IndexedDB à part (`rythme_safe`), une par jour, une avant chaque mise à jour (le texte brut, avant toute migration), une avant chaque restauration, effacement ou suppression de profil. Les 20 dernières sont gardées et restaurables depuis l'app.
- **Contrôle d'intégrité** : à chaque enregistrement, le nombre d'éléments par domaine est noté (`rythme_check`). À l'ouverture, si un domaine en a perdu, l'app alerte et garde une copie d'avant la perte.
- **Stockage plein** : une alerte s'affiche au lieu de l'échec silencieux.
- **PDF orphelins** : un PDF encore présent sans sa fiche peut être remis dans Revenus en un toucher.
- **Jeu** : son affichage avait déjà été retiré le 03/11 ; ses données restaient actives. Elles sont maintenant rangées dans `archive.jeu`, et incluses dans chaque copie. Les anciens champs retirés par `migrate()` (`holdings`, `targets`, `log`) vont aussi dans `archive` au lieu d'être supprimés.
- **Rappel** sur Aujourd'hui seulement si aucune copie complète depuis 14 jours, si une perte est détectée ou si le stockage est plein.

## À valider avec Paul
- Sauvegarde cloud automatique (Gist privé chiffré par mot de passe, ou autre) : pas faite, elle enverrait les fiches de paie hors du téléphone.

Related: [Données](../technique/donnees.md) · [Règles produit](../regles.md)

Up: [Décisions](README.md)
