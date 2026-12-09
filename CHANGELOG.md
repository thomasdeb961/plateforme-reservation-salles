# Journal des modifications

Ce projet suit le versionnement semantique (MAJEUR.MINEUR.CORRECTIF).

## [1.1.0] - 2026-12-09

### Ajouts
- Recherche des salles disponibles selon une date, une periode et une capacite minimale
  (route GET /api/rooms/available et formulaire de recherche). PR #5, Celestin.
- Gestion des reservations : creation, modification et annulation, avec refus des
  creneaux qui se chevauchent dans une meme salle (routes POST, PUT et DELETE,
  formulaire et boutons dans la page). PR #4, Thomas.
- Integration continue GitHub Actions : ESLint, verification de syntaxe et 41 tests
  automatises a chaque Pull Request et a chaque push sur main. PR #1.

### Corrections
- Les fichiers app.js et style.css n'etaient pas servis (erreur 404) : la page restait
  bloquee sur "Chargement...". PR #1.

### Compatibilite
- Les routes existantes (GET /api/health, /api/rooms, /api/reservations) sont inchangees.

## [1.0.0]

- Version initiale fournie par l'enseignant.
