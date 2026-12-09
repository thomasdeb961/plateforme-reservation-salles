const http = require("node:http");
const fs = require("node:fs");
const path = require("node:path");
const disponibilites = require("./src/disponibilites");
const reservations = require("./src/reservations");

const PORT = Number(process.env.PORT) || 3000;
const ROOT = __dirname;
const PUBLIC_DIR = path.join(ROOT, "public");
const DATA_DIR = process.env.DATA_DIR || path.join(ROOT, "data");
const TAILLE_MAX_CORPS = 10000;

const STATIC_FILES = {
  "/": { file: "index.html", type: "text/html; charset=utf-8" },
  "/app.js": { file: "app.js", type: "text/javascript; charset=utf-8" },
  "/style.css": { file: "style.css", type: "text/css; charset=utf-8" },
  "/recherche.js": { file: "recherche.js", type: "text/javascript; charset=utf-8" }
};

function readData(filename) {
  const file = path.join(DATA_DIR, filename);
  return JSON.parse(fs.readFileSync(file, "utf8"));
}

function writeData(filename, data) {
  const file = path.join(DATA_DIR, filename);
  fs.writeFileSync(file, JSON.stringify(data, null, 2) + "\n");
}

function sendJson(res, status, data) {
  res.writeHead(status, { "Content-Type": "application/json; charset=utf-8" });
  res.end(JSON.stringify(data, null, 2));
}

function serveStatic(res, entry) {
  const file = path.join(PUBLIC_DIR, entry.file);
  res.writeHead(200, { "Content-Type": entry.type });
  res.end(fs.readFileSync(file));
}

function rechercherSalles(res, parametres) {
  const criteres = {
    date: parametres.get("date"),
    start: parametres.get("start"),
    end: parametres.get("end"),
    capacity: Number(parametres.get("capacity") || 1)
  };
  const erreurs = disponibilites.validerRecherche(criteres);
  if (erreurs.length > 0) {
    return sendJson(res, 400, { error: "Recherche invalide", details: erreurs });
  }
  const resultat = disponibilites.sallesDisponibles(
    readData("rooms.json"),
    readData("reservations.json"),
    criteres
  );
  return sendJson(res, 200, resultat);
}

function readBody(req) {
  return new Promise(function(resolve, reject) {
    let body = "";
    req.on("data", function(chunk) {
      body += chunk;
      if (body.length > TAILLE_MAX_CORPS) {
        reject(new Error("Corps de requete trop volumineux"));
        req.destroy();
      }
    });
    req.on("end", function() {
      try {
        resolve(body ? JSON.parse(body) : {});
      } catch {
        reject(new Error("JSON invalide"));
      }
    });
    req.on("error", reject);
  });
}

async function enregistrerReservation(req, res, idExistant) {
  let donnees;
  try {
    donnees = await readBody(req);
  } catch (error) {
    return sendJson(res, 400, { error: error.message });
  }

  const liste = readData("reservations.json");
  const index = liste.findIndex(function(r) { return r.id === idExistant; });
  if (idExistant !== undefined && index === -1) {
    return sendJson(res, 404, { error: "Reservation introuvable" });
  }

  const erreurs = reservations.validerReservation(donnees, readData("rooms.json"));
  if (erreurs.length > 0) {
    return sendJson(res, 400, { error: "Reservation invalide", details: erreurs });
  }

  const demande = reservations.normaliser(donnees);
  const conflit = reservations.trouverConflit(liste, demande, idExistant);
  if (conflit) {
    return sendJson(res, 409, {
      error: "La salle est deja reservee sur ce creneau",
      conflit: conflit
    });
  }

  if (idExistant === undefined) {
    const creee = Object.assign({ id: reservations.prochainId(liste) }, demande);
    liste.push(creee);
    writeData("reservations.json", liste);
    return sendJson(res, 201, creee);
  }

  const modifiee = Object.assign({ id: idExistant }, demande);
  liste[index] = modifiee;
  writeData("reservations.json", liste);
  return sendJson(res, 200, modifiee);
}

function annulerReservation(res, id) {
  const liste = readData("reservations.json");
  const restantes = liste.filter(function(r) { return r.id !== id; });
  if (restantes.length === liste.length) {
    return sendJson(res, 404, { error: "Reservation introuvable" });
  }
  writeData("reservations.json", restantes);
  res.writeHead(204);
  return res.end();
}

const server = http.createServer(function(req, res) {
  const url = new URL(req.url, "http://localhost");
  const routeReservation = url.pathname.match(/^\/api\/reservations\/(\d+)$/);

  if (req.method === "GET" && STATIC_FILES[url.pathname]) {
    return serveStatic(res, STATIC_FILES[url.pathname]);
  }

  if (req.method === "GET" && url.pathname === "/api/health") {
    return sendJson(res, 200, { status: "ok" });
  }

  if (req.method === "GET" && url.pathname === "/api/rooms/available") {
    return rechercherSalles(res, url.searchParams);
  }

  if (req.method === "GET" && url.pathname === "/api/rooms") {
    return sendJson(res, 200, readData("rooms.json"));
  }

  if (req.method === "GET" && url.pathname === "/api/reservations") {
    return sendJson(res, 200, readData("reservations.json"));
  }

  if (req.method === "POST" && url.pathname === "/api/reservations") {
    return enregistrerReservation(req, res);
  }

  if (req.method === "PUT" && routeReservation) {
    return enregistrerReservation(req, res, Number(routeReservation[1]));
  }

  if (req.method === "DELETE" && routeReservation) {
    return annulerReservation(res, Number(routeReservation[1]));
  }

  return sendJson(res, 404, { error: "Route inconnue" });
});

if (require.main === module) {
  server.listen(PORT, function() {
    console.log("Application disponible sur http://localhost:" + PORT);
  });
}

module.exports = server;
