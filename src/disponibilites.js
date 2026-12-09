const { chevauche } = require("./reservations");
const HEURE = /^([01]\d|2[0-3]):[0-5]\d$/;
const DATE = /^\d{4}-\d{2}-\d{2}$/;

function estDateValide(valeur) {
  if (typeof valeur !== "string" || !DATE.test(valeur)) {
    return false;
  }
  const date = new Date(valeur + "T00:00:00Z");
  return !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === valeur;
}

function validerRecherche(criteres) {
  const erreurs = [];
  const c = criteres || {};

  if (!estDateValide(c.date)) {
    erreurs.push("La date doit etre au format AAAA-MM-JJ.");
  }
  if (!HEURE.test(c.start || "") || !HEURE.test(c.end || "")) {
    erreurs.push("Les heures doivent etre au format HH:MM.");
  } else if (c.start >= c.end) {
    erreurs.push("L'heure de fin doit etre apres l'heure de debut.");
  }
  if (!Number.isInteger(c.capacity) || c.capacity < 1) {
    erreurs.push("La capacite doit etre un nombre entier superieur ou egal a 1.");
  }

  return erreurs;
}

// Une salle est occupee si une de ses reservations chevauche la periode demandee.
// La regle de chevauchement est partagee avec la gestion des reservations.
function estOccupee(salle, reservations, criteres) {
  return reservations.some(function(reservation) {
    return reservation.roomId === salle.id && chevauche(reservation, criteres);
  });
}

function sallesDisponibles(salles, reservations, criteres) {
  return salles
    .filter(function(salle) { return salle.capacity >= criteres.capacity; })
    .filter(function(salle) { return !estOccupee(salle, reservations, criteres); })
    .sort(function(a, b) { return a.capacity - b.capacity; });
}

module.exports = {
  validerRecherche,
  sallesDisponibles
};
