const http = require("node:http");
const fs = require("node:fs");
const path = require("node:path");
const disponibilites = require("./src/disponibilites");

const PORT = Number(process.env.PORT) || 3000;
const ROOT = __dirname;
const PUBLIC_DIR = path.join(ROOT, "public");
const DATA_DIR = process.env.DATA_DIR || path.join(ROOT, "data");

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

const server = http.createServer(function(req, res) {
  const url = new URL(req.url, "http://localhost");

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

  if (url.pathname.startsWith("/api/reservations")) {
    return sendJson(res, 501, {
      error: "Fonctionnalite non implementee",
      message: "La gestion des reservations reste a developper."
    });
  }

  return sendJson(res, 404, { error: "Route inconnue" });
});

if (require.main === module) {
  server.listen(PORT, function() {
    console.log("Application disponible sur http://localhost:" + PORT);
  });
}

module.exports = server;
