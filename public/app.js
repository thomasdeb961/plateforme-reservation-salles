let salles = [];
let reservationEnCours = null;

const formulaire = document.getElementById("form-reservation");
const message = document.getElementById("message");

function nomSalle(roomId) {
  const salle = salles.find(function(s) { return s.id === roomId; });
  return salle ? salle.name : "Salle inconnue";
}

function afficherMessage(texte, type) {
  message.textContent = texte;
  message.className = "message " + (type || "");
}

async function loadRooms() {
  const response = await fetch("/api/rooms");
  salles = await response.json();
  const container = document.getElementById("rooms");
  const select = document.getElementById("champ-salle");
  container.innerHTML = "";
  select.innerHTML = "";
  salles.forEach(function(room) {
    const card = document.createElement("article");
    card.className = "room";
    const title = document.createElement("h3");
    title.textContent = room.name;
    const capacity = document.createElement("p");
    capacity.textContent = "Capacite : " + room.capacity + " personnes";
    const location = document.createElement("p");
    location.textContent = room.location;
    const description = document.createElement("p");
    description.textContent = room.description;
    card.append(title, capacity, location, description);
    container.appendChild(card);

    const option = document.createElement("option");
    option.value = room.id;
    option.textContent = room.name + " (" + room.capacity + " places)";
    select.appendChild(option);
  });
}

async function loadReservations() {
  const response = await fetch("/api/reservations");
  const reservations = await response.json();
  const container = document.getElementById("reservations");
  container.innerHTML = "";
  if (reservations.length === 0) {
    container.textContent = "Aucune reservation.";
    return;
  }
  reservations.forEach(function(reservation) {
    const item = document.createElement("article");
    item.className = "reservation";
    const texte = document.createElement("span");
    texte.textContent = reservation.title + " - " + nomSalle(reservation.roomId)
      + " - " + reservation.date + " de " + reservation.start + " a " + reservation.end
      + " (" + reservation.contact + ")";
    const modifier = document.createElement("button");
    modifier.type = "button";
    modifier.textContent = "Modifier";
    modifier.addEventListener("click", function() { commencerModification(reservation); });
    const annuler = document.createElement("button");
    annuler.type = "button";
    annuler.textContent = "Annuler";
    annuler.addEventListener("click", function() { annulerReservation(reservation); });
    item.append(texte, modifier, annuler);
    container.appendChild(item);
  });
}

function commencerModification(reservation) {
  reservationEnCours = reservation.id;
  document.getElementById("champ-salle").value = reservation.roomId;
  document.getElementById("champ-titre").value = reservation.title;
  document.getElementById("champ-date").value = reservation.date;
  document.getElementById("champ-debut").value = reservation.start;
  document.getElementById("champ-fin").value = reservation.end;
  document.getElementById("champ-contact").value = reservation.contact;
  document.getElementById("titre-formulaire").textContent = "Modifier la reservation";
  document.getElementById("bouton-enregistrer").textContent = "Enregistrer";
  document.getElementById("bouton-abandon").hidden = false;
  afficherMessage("");
  formulaire.scrollIntoView({ behavior: "smooth" });
}

function reinitialiserFormulaire() {
  reservationEnCours = null;
  formulaire.reset();
  document.getElementById("titre-formulaire").textContent = "Nouvelle reservation";
  document.getElementById("bouton-enregistrer").textContent = "Reserver";
  document.getElementById("bouton-abandon").hidden = true;
}

async function annulerReservation(reservation) {
  if (!window.confirm("Annuler la reservation \"" + reservation.title + "\" ?")) {
    return;
  }
  const response = await fetch("/api/reservations/" + reservation.id, { method: "DELETE" });
  if (response.status === 204) {
    afficherMessage("Reservation annulee.", "succes");
    if (reservationEnCours === reservation.id) {
      reinitialiserFormulaire();
    }
  } else {
    afficherMessage("Impossible d'annuler cette reservation.", "erreur");
  }
  await loadReservations();
}

formulaire.addEventListener("submit", async function(event) {
  event.preventDefault();
  const donnees = {
    roomId: Number(document.getElementById("champ-salle").value),
    title: document.getElementById("champ-titre").value,
    date: document.getElementById("champ-date").value,
    start: document.getElementById("champ-debut").value,
    end: document.getElementById("champ-fin").value,
    contact: document.getElementById("champ-contact").value
  };
  const modification = reservationEnCours !== null;
  const response = await fetch(
    modification ? "/api/reservations/" + reservationEnCours : "/api/reservations",
    {
      method: modification ? "PUT" : "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(donnees)
    }
  );
  const corps = await response.json();

  if (response.ok) {
    afficherMessage(modification ? "Reservation modifiee." : "Reservation enregistree.", "succes");
    reinitialiserFormulaire();
    await loadReservations();
  } else if (response.status === 409) {
    afficherMessage("Cette salle est deja reservee sur ce creneau (" + corps.conflit.title
      + ", " + corps.conflit.start + "-" + corps.conflit.end + ").", "erreur");
  } else {
    afficherMessage((corps.details || [corps.error]).join(" "), "erreur");
  }
});

document.getElementById("bouton-abandon").addEventListener("click", function() {
  reinitialiserFormulaire();
  afficherMessage("");
});

loadRooms()
  .then(loadReservations)
  .catch(function(error) {
    console.error(error);
  });
