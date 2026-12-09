const formulaireRecherche = document.getElementById("form-recherche");
const zoneResultats = document.getElementById("resultats-recherche");

function afficherResultats(salles) {
  zoneResultats.innerHTML = "";
  if (salles.length === 0) {
    zoneResultats.textContent = "Aucune salle ne correspond a ces criteres.";
    return;
  }
  salles.forEach(function(salle) {
    const ligne = document.createElement("article");
    ligne.className = "room";
    const nom = document.createElement("h3");
    nom.textContent = salle.name;
    const details = document.createElement("p");
    details.textContent = salle.capacity + " places - " + salle.location;
    ligne.append(nom, details);
    zoneResultats.appendChild(ligne);
  });
}

formulaireRecherche.addEventListener("submit", async function(event) {
  event.preventDefault();
  const parametres = new URLSearchParams({
    date: document.getElementById("recherche-date").value,
    start: document.getElementById("recherche-debut").value,
    end: document.getElementById("recherche-fin").value,
    capacity: document.getElementById("recherche-capacite").value
  });
  const response = await fetch("/api/rooms/available?" + parametres);
  const corps = await response.json();
  if (response.ok) {
    afficherResultats(corps);
  } else {
    zoneResultats.textContent = corps.details.join(" ");
  }
});
