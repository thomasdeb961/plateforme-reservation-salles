const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");

// Les tests travaillent sur une copie des donnees pour ne jamais modifier data/.
const dossierTest = fs.mkdtempSync(path.join(os.tmpdir(), "reservations-"));
fs.cpSync(path.join(__dirname, "..", "data"), dossierTest, { recursive: true });
process.env.DATA_DIR = dossierTest;

const server = require("../server");

let baseUrl;

test.before(async function() {
  await new Promise(function(resolve) {
    server.listen(0, resolve);
  });
  baseUrl = "http://localhost:" + server.address().port;
});

test.after(function() {
  server.close();
  fs.rmSync(dossierTest, { recursive: true, force: true });
});

function envoyer(methode, route, corps) {
  return fetch(baseUrl + route, {
    method: methode,
    headers: { "Content-Type": "application/json" },
    body: corps === undefined ? undefined : JSON.stringify(corps)
  });
}

const nouvelle = {
  roomId: 4,
  title: "Soutenance projet Git",
  date: "2026-12-14",
  start: "09:00",
  end: "11:00",
  contact: "jury@example.fr"
};

test("creer une reservation valide renvoie 201 et l'enregistre", async function() {
  const response = await envoyer("POST", "/api/reservations", nouvelle);
  const creee = await response.json();
  assert.equal(response.status, 201);
  assert.equal(creee.title, "Soutenance projet Git");
  const liste = await (await fetch(baseUrl + "/api/reservations")).json();
  assert.ok(liste.some(function(r) { return r.id === creee.id; }));
});

test("un creneau qui chevauche une reservation de la meme salle renvoie 409", async function() {
  const response = await envoyer("POST", "/api/reservations",
    Object.assign({}, nouvelle, { start: "10:00", end: "12:00" }));
  assert.equal(response.status, 409);
});

test("un creneau bout a bout est accepte", async function() {
  const response = await envoyer("POST", "/api/reservations",
    Object.assign({}, nouvelle, { start: "11:00", end: "12:00", title: "Debrief" }));
  assert.equal(response.status, 201);
});

test("des donnees invalides renvoient 400 avec le detail des erreurs", async function() {
  const response = await envoyer("POST", "/api/reservations",
    Object.assign({}, nouvelle, { end: "08:00", contact: "" }));
  const corps = await response.json();
  assert.equal(response.status, 400);
  assert.equal(corps.details.length, 2);
});

test("un corps JSON invalide renvoie 400", async function() {
  const response = await fetch(baseUrl + "/api/reservations", { method: "POST", body: "{pas du json" });
  assert.equal(response.status, 400);
});

test("modifier une reservation sans changer son creneau est accepte", async function() {
  const response = await envoyer("PUT", "/api/reservations/1", {
    roomId: 1, title: "Formation Java avancee", date: "2026-11-10",
    start: "09:00", end: "12:00", contact: "formation@example.fr"
  });
  assert.equal(response.status, 200);
  assert.equal((await response.json()).title, "Formation Java avancee");
});

test("modifier une reservation vers un creneau occupe renvoie 409", async function() {
  const response = await envoyer("PUT", "/api/reservations/3", {
    roomId: 2, title: "Reunion equipe", date: "2026-11-10",
    start: "15:00", end: "16:00", contact: "equipe@example.fr"
  });
  assert.equal(response.status, 409);
});

test("modifier une reservation inexistante renvoie 404", async function() {
  const response = await envoyer("PUT", "/api/reservations/999", nouvelle);
  assert.equal(response.status, 404);
});

test("annuler une reservation renvoie 204 puis 404 la deuxieme fois", async function() {
  const premiere = await envoyer("DELETE", "/api/reservations/2");
  assert.equal(premiere.status, 204);
  const seconde = await envoyer("DELETE", "/api/reservations/2");
  assert.equal(seconde.status, 404);
});
