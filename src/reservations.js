const HEURE = /^([01]\d|2[0-3]):[0-5]\d$/;
const DATE = /^\d{4}-\d{2}-\d{2}$/;
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const TITRE_MAX = 100;

function estDateValide(valeur) {
  if (typeof valeur !== "string" || !DATE.test(valeur)) {
    return false;
  }
  const date = new Date(valeur + "T00:00:00Z");
  return !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === valeur;
}

function estHeureValide(valeur) {
  return typeof valeur === "string" && HEURE.test(valeur);
}

// Deux creneaux se chevauchent s'ils partagent au moins une minute.
// Un creneau qui commence a l'heure exacte de fin d'un autre ne le chevauche pas.
function chevauche(a, b) {
  return a.date === b.date && a.start < b.end && b.start < a.end;
}

function validerReservation(donnees, salles) {
  const erreurs = [];
  const d = donnees || {};

  if (!salles.some(function(salle) { return salle.id === d.roomId; })) {
    erreurs.push("La salle demandee n'existe pas.");
  }
  if (typeof d.title !== "string" || d.title.trim() === "") {
    erreurs.push("L'intitule est obligatoire.");
  } else if (d.title.trim().length > TITRE_MAX) {
    erreurs.push("L'intitule ne doit pas depasser " + TITRE_MAX + " caracteres.");
  }
  if (!estDateValide(d.date)) {
    erreurs.push("La date doit etre au format AAAA-MM-JJ.");
  }
  if (!estHeureValide(d.start) || !estHeureValide(d.end)) {
    erreurs.push("Les heures doivent etre au format HH:MM.");
  } else if (d.start >= d.end) {
    erreurs.push("L'heure de fin doit etre apres l'heure de debut.");
  }
  if (typeof d.contact !== "string" || !EMAIL.test(d.contact.trim())) {
    erreurs.push("Le contact doit etre une adresse e-mail valide.");
  }

  return erreurs;
}

// Cherche une reservation de la meme salle qui chevauche le creneau demande.
// idIgnore permet d'exclure la reservation elle-meme lors d'une modification.
function trouverConflit(reservations, demande, idIgnore) {
  return reservations.find(function(reservation) {
    return reservation.id !== idIgnore
      && reservation.roomId === demande.roomId
      && chevauche(reservation, demande);
  }) || null;
}

function normaliser(donnees) {
  return {
    roomId: donnees.roomId,
    title: donnees.title.trim(),
    date: donnees.date,
    start: donnees.start,
    end: donnees.end,
    contact: donnees.contact.trim()
  };
}

function prochainId(reservations) {
  return reservations.reduce(function(max, r) { return Math.max(max, r.id); }, 0) + 1;
}

module.exports = {
  chevauche,
  validerReservation,
  trouverConflit,
  normaliser,
  prochainId
};
