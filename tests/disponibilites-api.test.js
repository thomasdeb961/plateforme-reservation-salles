const test = require("node:test");
const assert = require("node:assert/strict");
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
});

async function rechercher(parametres) {
  const response = await fetch(baseUrl + "/api/rooms/available?" + new URLSearchParams(parametres));
  return { status: response.status, corps: await response.json() };
}

test("la recherche exclut la salle Atlas reservee le 10/11 de 9h a 12h", async function() {
  const { status, corps } = await rechercher({ date: "2026-11-10", start: "10:00", end: "11:00", capacity: "10" });
  assert.equal(status, 200);
  const noms = corps.map(function(salle) { return salle.name; });
  assert.ok(!noms.includes("Atlas"));
  assert.ok(noms.includes("Horizon"));
});

test("la recherche filtre sur la capacite", async function() {
  const { corps } = await rechercher({ date: "2026-12-20", start: "09:00", end: "10:00", capacity: "25" });
  assert.deepEqual(corps.map(function(salle) { return salle.name; }), ["Agora"]);
});

test("des parametres manquants ou invalides renvoient 400", async function() {
  const { status, corps } = await rechercher({ date: "demain", start: "10:00", end: "09:00" });
  assert.equal(status, 400);
  assert.equal(corps.details.length, 2);
});
