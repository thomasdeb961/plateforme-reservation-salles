const test = require("node:test");
const assert = require("node:assert/strict");
const { validerRecherche, sallesDisponibles } = require("../src/disponibilites");

const salles = [
  { id: 1, name: "Atlas", capacity: 12 },
  { id: 2, name: "Horizon", capacity: 24 },
  { id: 3, name: "Pixel", capacity: 8 }
];

const reservations = [
  { id: 1, roomId: 1, date: "2026-12-15", start: "09:00", end: "12:00" }
];

function criteres(changements) {
  return Object.assign({ date: "2026-12-15", start: "14:00", end: "16:00", capacity: 10 }, changements);
}

function noms(liste) {
  return liste.map(function(salle) { return salle.name; });
}

test("des criteres complets sont valides", function() {
  assert.deepEqual(validerRecherche(criteres()), []);
});

test("une date impossible est refusee", function() {
  assert.equal(validerRecherche(criteres({ date: "2026-13-01" })).length, 1);
});

test("une periode dont la fin precede le debut est refusee", function() {
  assert.equal(validerRecherche(criteres({ start: "16:00", end: "14:00" })).length, 1);
  assert.equal(validerRecherche(criteres({ start: "14:00", end: "14:00" })).length, 1);
});

test("une capacite nulle, negative ou decimale est refusee", function() {
  assert.equal(validerRecherche(criteres({ capacity: 0 })).length, 1);
  assert.equal(validerRecherche(criteres({ capacity: -3 })).length, 1);
  assert.equal(validerRecherche(criteres({ capacity: 2.5 })).length, 1);
});

test("seules les salles de capacite suffisante sont proposees", function() {
  assert.deepEqual(noms(sallesDisponibles(salles, [], criteres({ capacity: 10 }))), ["Atlas", "Horizon"]);
});

test("une capacite exactement egale a celle de la salle est acceptee", function() {
  assert.deepEqual(noms(sallesDisponibles(salles, [], criteres({ capacity: 24 }))), ["Horizon"]);
});

test("une salle reservee sur une periode qui chevauche est exclue", function() {
  const resultat = sallesDisponibles(salles, reservations, criteres({ start: "11:00", end: "13:00" }));
  assert.deepEqual(noms(resultat), ["Horizon"]);
});

test("une salle reservee juste avant la periode reste disponible", function() {
  const resultat = sallesDisponibles(salles, reservations, criteres({ start: "12:00", end: "13:00" }));
  assert.deepEqual(noms(resultat), ["Atlas", "Horizon"]);
});

test("une reservation un autre jour ne bloque pas la salle", function() {
  const resultat = sallesDisponibles(salles, reservations, criteres({ date: "2026-12-16", start: "09:00", end: "12:00" }));
  assert.deepEqual(noms(resultat), ["Atlas", "Horizon"]);
});

test("aucune salle assez grande renvoie une liste vide", function() {
  assert.deepEqual(sallesDisponibles(salles, [], criteres({ capacity: 100 })), []);
});
