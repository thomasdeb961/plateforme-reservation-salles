# Plateforme de reservation de salles

Application pedagogique de gestion des salles d'un centre de formation.

## Environnement

- Node.js 20 ou superieur
- Aucun paquet externe necessaire

## Lancement

Depuis le dossier du projet :

```bash
npm start
```

Ouvrir ensuite http://localhost:3000

## API disponible

- GET /api/health
- GET /api/rooms
- GET /api/reservations
- GET /api/rooms/available?date=AAAA-MM-JJ&start=HH:MM&end=HH:MM&capacity=N :
  salles libres sur toute la periode et d'une capacite suffisante (200, 400 parametres invalides)
- POST /api/reservations : creer une reservation (201, 400 donnees invalides, 409 creneau deja pris)
- PUT /api/reservations/:id : modifier une reservation (200, 400, 404, 409)
- DELETE /api/reservations/:id : annuler une reservation (204, 404)

Une salle ne peut pas avoir deux reservations qui se chevauchent le meme jour.
Des creneaux bout a bout (09:00-12:00 puis 12:00-14:00) sont autorises.

## Donnees

Les donnees de demonstration sont stockees dans le dossier data.

## Evolutions attendues

Le projet constitue une base de travail. Les evolutions fonctionnelles
sont a definir et a realiser dans le cadre du sujet d'evaluation.
