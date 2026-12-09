const test = require("node:test");
const assert = require("node:assert/strict");
const {
  chevauche,
  validerReservation,
  trouverConflit,
  prochainId
} = require("../src/reservations");

const salles = [{ id: 1, name: "Atlas", capacity: 12 }];

function reservationValide(changements) {
  return Object.assign({
    roomId: 1,
    title: "Formation Git",
    date: "2026-12-15",
    start: "09:00",
    end: "12:00",
    contact: "formateur@example.fr"
  }, changements);
}

test("une reservation complete est valide", function() {
  assert.deepEqual(validerReservation(reservationValide(), salles), []);
});

test("une salle inexistante est refusee", function() {
  const erreurs = validerReservation(reservationValide({ roomId: 99 }), salles);
  assert.equal(erreurs.length, 1);
});

test("un intitule vide ou fait d'espaces est refuse", function() {
  assert.equal(validerReservation(reservationValide({ title: "   " }), salles).length, 1);
});

test("une date impossible est refusee (31 fevrier)", function() {
  assert.equal(validerReservation(reservationValide({ date: "2026-02-31" }), salles).length, 1);
});

test("une heure mal formee est refusee", function() {
  assert.equal(validerReservation(reservationValide({ start: "9h" }), salles).length, 1);
  assert.equal(validerReservation(reservationValide({ end: "24:00" }), salles).length, 1);
});

test("la fin doit etre strictement apres le debut", function() {
  assert.equal(validerReservation(reservationValide({ start: "10:00", end: "10:00" }), salles).length, 1);
  assert.equal(validerReservation(reservationValide({ start: "11:00", end: "10:00" }), salles).length, 1);
});

test("un contact sans adresse e-mail valide est refuse", function() {
  assert.equal(validerReservation(reservationValide({ contact: "pas-un-mail" }), salles).length, 1);
});

test("deux creneaux qui se recouvrent se chevauchent", function() {
  const a = { date: "2026-12-15", start: "09:00", end: "12:00" };
  assert.equal(chevauche(a, { date: "2026-12-15", start: "11:00", end: "13:00" }), true);
  assert.equal(chevauche(a, { date: "2026-12-15", start: "10:00", end: "11:00" }), true);
});

test("des creneaux bout a bout ne se chevauchent pas", function() {
  const a = { date: "2026-12-15", start: "09:00", end: "12:00" };
  assert.equal(chevauche(a, { date: "2026-12-15", start: "12:00", end: "14:00" }), false);
  assert.equal(chevauche(a, { date: "2026-12-15", start: "07:00", end: "09:00" }), false);
});

test("le meme creneau un autre jour ne chevauche pas", function() {
  const a = { date: "2026-12-15", start: "09:00", end: "12:00" };
  assert.equal(chevauche(a, { date: "2026-12-16", start: "09:00", end: "12:00" }), false);
});

test("un conflit n'est detecte que dans la meme salle", function() {
  const existantes = [{ id: 1, roomId: 1, date: "2026-12-15", start: "09:00", end: "12:00" }];
  assert.ok(trouverConflit(existantes, { roomId: 1, date: "2026-12-15", start: "10:00", end: "11:00" }));
  assert.equal(trouverConflit(existantes, { roomId: 2, date: "2026-12-15", start: "10:00", end: "11:00" }), null);
});

test("une reservation modifiee n'entre pas en conflit avec elle-meme", function() {
  const existantes = [{ id: 1, roomId: 1, date: "2026-12-15", start: "09:00", end: "12:00" }];
  assert.equal(trouverConflit(existantes, { roomId: 1, date: "2026-12-15", start: "09:30", end: "12:00" }, 1), null);
});

test("le prochain identifiant suit le plus grand existant", function() {
  assert.equal(prochainId([]), 1);
  assert.equal(prochainId([{ id: 3 }, { id: 7 }]), 8);
});
