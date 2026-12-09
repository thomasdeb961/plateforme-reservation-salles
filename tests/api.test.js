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

test("GET /api/health repond ok", async function() {
  const response = await fetch(baseUrl + "/api/health");
  assert.equal(response.status, 200);
  assert.deepEqual(await response.json(), { status: "ok" });
});

test("GET /api/rooms renvoie les salles avec leurs informations", async function() {
  const response = await fetch(baseUrl + "/api/rooms");
  const rooms = await response.json();
  assert.equal(response.status, 200);
  assert.ok(rooms.length > 0);
  rooms.forEach(function(room) {
    assert.equal(typeof room.name, "string");
    assert.equal(typeof room.capacity, "number");
  });
});

test("GET /api/reservations renvoie une liste", async function() {
  const response = await fetch(baseUrl + "/api/reservations");
  assert.equal(response.status, 200);
  assert.ok(Array.isArray(await response.json()));
});

test("la page d'accueil et ses fichiers statiques sont servis", async function() {
  for (const route of ["/", "/app.js", "/style.css"]) {
    const response = await fetch(baseUrl + route);
    assert.equal(response.status, 200, route + " doit repondre 200");
  }
});

test("une route inconnue renvoie 404", async function() {
  const response = await fetch(baseUrl + "/api/inexistante");
  assert.equal(response.status, 404);
});

test("les fichiers hors du dossier public ne sont pas accessibles", async function() {
  for (const route of ["/server.js", "/package.json", "/data/rooms.json"]) {
    const response = await fetch(baseUrl + route);
    assert.equal(response.status, 404, route + " ne doit pas etre accessible");
  }
});
