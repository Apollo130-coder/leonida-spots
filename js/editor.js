
/* =========================================================
   CARTE RP — ÉDITEUR LOCAL
   Gestion des lieux, gangs, territoires et fichiers JSON
   ========================================================= */

const EDITOR_STORAGE_KEY = "carte-rp-editor-data-v1";

let editorEnabled = false;
let placementMode = false;
let territoryDrawControl = null;
let territoryFeatureGroup = null;
let editingLocationId = null;

/* =========================================================
   OUTILS
   ========================================================= */

function editorEscape(value) {
  return String(value ?? "").replace(/[&<>"']/g, char => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#039;"
  })[char]);
}

function editorStatus(message, error = false) {
  const status = document.getElementById("save-status");
  if (!status) return;

  status.textContent = message;
  status.style.color = error ? "#ff647c" : "#63dfa8";
}

function getEditorData() {
  return {
    locations: window.RPApp.locations,
    territories: window.RPApp.territories,
    gangs: window.RPApp.gangs,
    cities: window.RPApp.cities
  };
}

function saveEditorData() {
  try {
    localStorage.setItem(
      EDITOR_STORAGE_KEY,
      JSON.stringify(getEditorData())
    );

    editorStatus("✓ Modifications sauvegardées sur cet appareil.");
  } catch (error) {
    console.error(error);
    editorStatus("Erreur pendant la sauvegarde locale.", true);
  }
}

function refreshEditor() {
  window.RPApp.refresh();
  renderEditorLocations();
  renderEditorGangs();
  renderEditorTerritories();
  saveEditorData();
}

/* =========================================================
   RESTAURATION DES DONNÉES LOCALES
   ========================================================= */

function restoreEditorData() {
  try {
    const saved = localStorage.getItem(EDITOR_STORAGE_KEY);
    if (!saved) return;

    const data = JSON.parse(saved);

    if (Array.isArray(data.locations)) {
      window.RPApp.locations = data.locations;
    }

    if (Array.isArray(data.gangs)) {
      window.RPApp.gangs = data.gangs;
    }

    if (Array.isArray(data.territories)) {
      window.RPApp.territories = data.territories;
    }

    if (Array.isArray(data.cities)) {
      window.RPApp.cities = data.cities;
    }

    editorStatus("✓ Tes dernières modifications locales ont été restaurées.");
  } catch (error) {
    console.error("Restauration impossible :", error);
    editorStatus("Impossible de restaurer les données locales.", true);
  }
}

/* =========================================================
   ACTIVATION DE L'ÉDITEUR
   ========================================================= */

function setupEditorAccess() {
  const button = document.getElementById("admin-toggle");
  const section = document.getElementById("editor-section");

  if (!button || !section) return;

  function setEditorMode(enabled) {
    editorEnabled = enabled;
    section.hidden = !enabled;
    section.style.display = enabled ? "block" : "none";
    button.textContent = enabled ? "Fermer l'éditeur" : "Mode éditeur";

    if (enabled) {
      section.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }

  button.addEventListener("click", () => {
    setEditorMode(!editorEnabled);
  });

  if (new URLSearchParams(window.location.search).has("admin")) {
    setEditorMode(true);
  }

  document.addEventListener("keydown", event => {
    if (event.key === "Escape" && editorEnabled) {
      setEditorMode(false);
      placementMode = false;
      editorStatus("Éditeur fermé.");
    }
  });
}

/* =========================================================
   INTERFACE DE L'ÉDITEUR
   ========================================================= */

function buildEditorInterface() {
  const container = document.getElementById("editor-form-container");
  if (!container) return;

  container.innerHTML = `
    <div class="editor-form">

      <div class="editor-actions">
        <button type="button" class="primary-button" id="editor-new-location">
          + Ajouter un lieu
        </button>

        <button type="button" class="secondary" id="editor-new-gang">
          + Ajouter un gang / MC
        </button>

        <button type="button" class="secondary" id="editor-start-territory">
          Dessiner un territoire
        </button>
      </div>

      <div id="editor-location-form"></div>

      <div id="editor-gang-form"></div>

      <hr>

      <h3>Gestion des lieux</h3>
      <div id="editor-locations-list"></div>

      <hr>

      <h3>Gestion des groupes</h3>
      <div id="editor-gangs-list"></div>

      <hr>

      <h3>Gestion des territoires</h3>
      <div id="editor-territories-list"></div>

      <hr>

      <h3>Import et export des données</h3>
      <p>
        Exporte les fichiers JSON pour publier tes modifications sur GitHub.
      </p>

      <div class="editor-actions">
        <button type="button" class="primary-button" id="editor-export-all">
          Exporter tous les fichiers
        </button>

        <button type="button" class="secondary" id="editor-import">
          Importer un fichier JSON
        </button>

        <button type="button" class="danger" id="editor-reset">
          Réinitialiser les données locales
        </button>
      </div>

      <input
        type="file"
        id="editor-import-file"
        accept=".json,application/json"
        hidden
      >

      <p class="editor-help">
        Attention : cet éditeur est local et n'est pas protégé par un système
        d'authentification. Les visiteurs peuvent inspecter le code du site.
      </p>
    </div>
  `;

  document.getElementById("editor-new-location")
    ?.addEventListener("click", () => showLocationForm());

  document.getElementById("editor-new-gang")
    ?.addEventListener("click", showGangForm);

  document.getElementById("editor-start-territory")
    ?.addEventListener("click", startTerritoryDrawing);

  document.getElementById("editor-export-all")
    ?.addEventListener("click", exportAllData);

  document.getElementById("editor-import")
    ?.addEventListener("click", () => {
      document.getElementById("editor-import-file")?.click();
    });

  document.getElementById("editor-import-file")
    ?.addEventListener("change", importDataFile);

  document.getElementById("editor-reset")
    ?.addEventListener("click", resetLocalData);

  renderEditorLocations();
  renderEditorGangs();
  renderEditorTerritories();
}

/* =========================================================
   FORMULAIRE DES LIEUX
   ========================================================= */

function showLocationForm(place = null, coords = null) {
  const container = document.getElementById("editor-location-form");
  if (!container) return;

  editingLocationId = place?.id || null;

  const value = place || {
    nom: "",
    type: "hotel",
    ville: "",
    coords: coords || [0, 0],
    description: "",
    gang_id: "",
    image: "",
    credit: "",
    tags: []
  };

  const gangOptions = window.RPApp.gangs.map(gang => `
    <option value="${editorEscape(gang.id)}"
      ${value.gang_id === gang.id ? "selected" : ""}>
      ${editorEscape(gang.nom)}
    </option>
  `).join("");

  container.innerHTML = `
    <form id="editor-location-form-element">
      <h3>${place ? "Modifier un lieu" : "Ajouter un lieu"}</h3>

      <label for="edit-name">Nom du lieu</label>
      <input id="edit-name" required value="${editorEscape(value.nom)}">

      <label for="edit-type">Type</label>
      <select id="edit-type" required>
        ${Object.entries({
          hotel: "Hôtel",
          batiment: "Bâtiment",
          garage: "Garage",
          maison: "Maison",
          entrepot: "Entrepôt",
          repere_gang: "Repère de gang",
          repere_mc: "Repère de MC"
        }).map(([key, label]) => `
          <option value="${key}" ${value.type === key ? "selected" : ""}>
            ${label}
          </option>
        `).join("")}
      </select>

      <label for="edit-city">Ville / quartier</label>
      <input id="edit-city" value="${editorEscape(value.ville)}">

      <label for="edit-x">Coordonnée X</label>
      <input id="edit-x" type="number" step="any" required
        value="${Number(value.coords[0]) || 0}">

      <label for="edit-y">Coordonnée Y</label>
      <input id="edit-y" type="number" step="any" required
        value="${Number(value.coords[1]) || 0}">

      <p class="editor-help">
        Tu peux aussi cliquer sur la carte après avoir choisi « Placer sur la carte ».
      </p>

      <button type="button" class="secondary" id="editor-place-on-map">
        Placer sur la carte
      </button>

      <label for="edit-description">Description</label>
      <textarea id="edit-description">${editorEscape(value.description)}</textarea>

      <label for="edit-gang">Gang / MC associé</label>
      <select id="edit-gang">
        <option value="">Aucun groupe</option>
        ${gangOptions}
      </select>

      <label for="edit-image">URL de l'image (facultatif)</label>
      <input id="edit-image" type="url" value="${editorEscape(value.image)}">

      <label for="edit-credit">Crédit de l'image</label>
      <input id="edit-credit" value="${editorEscape(value.credit)}">

      <label for="edit-tags">Tags (séparés par des virgules)</label>
      <input id="edit-tags" value="${editorEscape((value.tags || []).join(", "))}">

      <div class="editor-actions">
        <button type="submit" class="primary-button">Enregistrer le lieu</button>
        <button type="button" class="secondary" id="editor-cancel-location">Annuler</button>
      </div>
    </form>
  `;

  document.getElementById("editor-location-form-element")
    ?.addEventListener("submit", saveLocationForm);

  document.getElementById("editor-cancel-location")
    ?.addEventListener("click", () => {
      container.innerHTML = "";
      placementMode = false;
    });

  document.getElementById("editor-place-on-map")
    ?.addEventListener("click", () => {
      placementMode = true;
      editorStatus("Clique sur la carte pour choisir l'emplacement du lieu.");

      const map = window.RPApp.map();

      if (map) {
        map.getContainer().style.cursor = "crosshair";
        map.once("click", event => {
          document.getElementById("edit-x").value = event.latlng.lng;
          document.getElementById("edit-y").value = -event.latlng.lat;
          map.getContainer().style.cursor = "";
          placementMode = false;
          editorStatus("Position sélectionnée. Enregistre le lieu.");
        });
      }
    });
}

function saveLocationForm(event) {
  event.preventDefault();

  const id = editingLocationId ||
    "lieu-" + Date.now().toString(36);

  const place = {
    id,
    nom: document.getElementById("edit-name").value.trim(),
    type: document.getElementById("edit-type").value,
    ville: document.getElementById("edit-city").value.trim(),
    coords: [
      Number(document.getElementById("edit-x").value),
      Number(document.getElementById("edit-y").value)
    ],
    description: document.getElementById("edit-description").value.trim(),
    gang_id: document.getElementById("edit-gang").value,
    image: document.getElementById("edit-image").value.trim(),
    credit: document.getElementById("edit-credit").value.trim(),
    tags: document.getElementById("edit-tags").value
      .split(",")
      .map(tag => tag.trim())
      .filter(Boolean)
  };

  if (!place.nom || !place.coords.every(Number.isFinite)) {
    editorStatus("Vérifie le nom et les coordonnées.", true);
    return;
  }

  const current = [...window.RPApp.locations];
  const index = current.findIndex(item => item.id === id);

  if (index >= 0) {
    current[index] = place;
  } else {
    current.push(place);
  }

  window.RPApp.locations = current;

  document.getElementById("editor-location-form").innerHTML = "";
  editingLocationId = null;

  refreshEditor();
  editorStatus("Lieu enregistré.");
}

/* =========================================================
   LISTE ET ACTIONS SUR LES LIEUX
   ========================================================= */

function renderEditorLocations() {
  const container = document.getElementById("editor-locations-list");
  if (!container) return;

  const places = window.RPApp.locations;

  if (!places.length) {
    container.innerHTML = "<p>Aucun lieu enregistré.</p>";
    return;
  }

  container.innerHTML = places.map(place => `
    <div class="gang-card">
      <strong>${editorEscape(place.nom)}</strong>
      <p>${editorEscape(place.type)} · ${editorEscape(place.ville)}</p>
      <div class="editor-actions">
        <button class="secondary" data-edit-location="${editorEscape(place.id)}">Modifier</button>
        <button class="danger" data-delete-location="${editorEscape(place.id)}">Supprimer</button>
      </div>
    </div>
  `).join("");

  container.querySelectorAll("[data-edit-location]").forEach(button => {
    button.addEventListener("click", () => {
      const place = window.RPApp.locations.find(
        item => item.id === button.dataset.editLocation
      );

      if (place) showLocationForm(place);
    });
  });

  container.querySelectorAll("[data-delete-location]").forEach(button => {
    button.addEventListener("click", () => {
      const id = button.dataset.deleteLocation;
      const place = window.RPApp.locations.find(item => item.id === id);

      if (!place || !confirm(`Supprimer « ${place.nom} » ?`)) return;

      window.RPApp.locations =
        window.RPApp.locations.filter(item => item.id !== id);

      refreshEditor();
      editorStatus("Lieu supprimé.");
    });
  });
}

/* =========================================================
   FORMULAIRE DES GANGS / MC
   ========================================================= */

function showGangForm(gang = null) {
  const container = document.getElementById("editor-gang-form");
  if (!container) return;

  container.innerHTML = `
    <form id="editor-gang-form-element">
      <h3>${gang ? "Modifier le groupe" : "Ajouter un gang / MC"}</h3>

      <label for="gang-name">Nom</label>
      <input id="gang-name" required value="${editorEscape(gang?.nom || "")}">

      <label for="gang-type">Type</label>
      <select id="gang-type">
        <option value="gang" ${gang?.type !== "mc" ? "selected" : ""}>Gang</option>
        <option value="mc" ${gang?.type === "mc" ? "selected" : ""}>MC</option>
      </select>

      <label for="gang-color">Couleur du groupe</label>
      <input id="gang-color" type="color" value="${editorEscape(gang?.couleur || "#f052b5")}">

      <label for="gang-description">Description</label>
      <textarea id="gang-description">${editorEscape(gang?.description || "")}</textarea>

      <div class="editor-actions">
        <button type="submit" class="primary-button">Enregistrer le groupe</button>
        <button type="button" class="secondary" id="gang-cancel">Annuler</button>
      </div>
    </form>
  `;

  document.getElementById("editor-gang-form-element")
    ?.addEventListener("submit", event => {
      event.preventDefault();

      const id = gang?.id || "groupe-" + Date.now().toString(36);

      const newGang = {
        id,
        nom: document.getElementById("gang-name").value.trim(),
        type: document.getElementById("gang-type").value,
        couleur: document.getElementById("gang-color").value,
        description: document.getElementById("gang-description").value.trim()
      };

      if (!newGang.nom) return;

      const current = [...window.RPApp.gangs];
      const index = current.findIndex(item => item.id === id);

      if (index >= 0) current[index] = newGang;
      else current.push(newGang);

      window.RPApp.gangs = current;

      container.innerHTML = "";
      refreshEditor();
      editorStatus("Groupe enregistré.");
    });

  document.getElementById("gang-cancel")
    ?.addEventListener("click", () => {
      container.innerHTML = "";
    });
}

function renderEditorGangs() {
  const container = document.getElementById("editor-gangs-list");
  if (!container) return;

  container.innerHTML = window.RPApp.gangs.map(gang => `
    <div class="gang-card">
      <strong>
        <span class="gang-color" style="background:${editorEscape(gang.couleur)}"></span>
        ${editorEscape(gang.nom)}
      </strong>
      <p>${gang.type === "mc" ? "MC" : "Gang"}</p>
      <div class="editor-actions">
        <button class="secondary" data-edit-gang="${editorEscape(gang.id)}">Modifier</button>
        <button class="danger" data-delete-gang="${editorEscape(gang.id)}">Supprimer</button>
      </div>
    </div>
  `).join("") || "<p>Aucun groupe enregistré.</p>";

  container.querySelectorAll("[data-edit-gang]").forEach(button => {
    button.addEventListener("click", () => {
      const gang = window.RPApp.gangs.find(
        item => item.id === button.dataset.editGang
      );

      if (gang) showGangForm(gang);
    });
  });

  container.querySelectorAll("[data-delete-gang]").forEach(button => {
    button.addEventListener("click", () => {
      const id = button.dataset.deleteGang;
      const gang = window.RPApp.gangs.find(item => item.id === id);

      if (!gang || !confirm(`Supprimer « ${gang.nom} » ?`)) return;

      window.RPApp.gangs =
        window.RPApp.gangs.filter(item => item.id !== id);

      window.RPApp.locations = window.RPApp.locations.map(place =>
        place.gang_id === id ? { ...place, gang_id: "" } : place
      );

      window.RPApp.territories =
        window.RPApp.territories.filter(item => item.gang_id !== id);

      refreshEditor();
      editorStatus("Groupe supprimé et associations retirées.");
    });
  });
}

/* =========================================================
   DESSIN DES TERRITOIRES
   ========================================================= */

function setupTerritoryDrawing() {
  const map = window.RPApp.map();

  if (!map || !window.L || !L.Control.Draw) {
    editorStatus("Outil de dessin indisponible. Vérifie le chargement de Leaflet.draw.", true);
    return;
  }

  if (territoryDrawControl) return;

  territoryFeatureGroup = new L.FeatureGroup();
  map.addLayer(territoryFeatureGroup);

  territoryDrawControl = new L.Control.Draw({
    position: "topleft",
    draw: {
      polygon: {
        allowIntersection: false,
        showArea: true,
        shapeOptions: {
          color: "#f052b5",
          fillColor: "#f052b5",
          fillOpacity: 0.2
        }
      },
      rectangle: false,
      circle: false,
      circlemarker: false,
      marker: false,
      polyline: false
    },
    edit: {
      featureGroup: territoryFeatureGroup,
      remove: true
    }
  });

  map.addControl(territoryDrawControl);

  map.on(L.Draw.Event.CREATED, event => {
    const layer = event.layer;

    const gangOptions = window.RPApp.gangs.map(gang =>
      `${gang.id} — ${gang.nom}`
    ).join("\n");

    if (!window.RPApp.gangs.length) {
      alert("Crée d'abord un gang ou un MC.");
      return;
    }

    const selected = prompt(
      "Choisis le groupe associé en saisissant son ID :\n\n" + gangOptions
    );

    const gang = window.RPApp.gangs.find(item => item.id === selected);

    if (!gang) {
      alert("Groupe introuvable. Territoire non enregistré.");
      return;
    }

    const name = prompt("Nom du territoire :", gang.nom);

    if (name === null) return;

    const coordinates = layer.getLatLngs()[0].map(point => [
      point.lng,
      -point.lat
    ]);

    const territory = {
      id: "territoire-" + Date.now().toString(36),
      gang_id: gang.id,
      nom: name.trim() || gang.nom,
      polygone: coordinates
    };

    window.RPApp.territories = [
      ...window.RPApp.territories,
      territory
    ];

    refreshEditor();
    editorStatus("Territoire ajouté.");
  });

  map.on(L.Draw.Event.EDITED, event => {
    event.layers.eachLayer(layer => {
      const id = layer.options.territoryId;
      if (!id) return;

      const territory = window.RPApp.territories.find(item => item.id === id);
      if (!territory) return;

      territory.polygone = layer.getLatLngs()[0].map(point => [
        point.lng,
        -point.lat
      ]);
    });

    refreshEditor();
    editorStatus("Territoire modifié.");
  });

  map.on(L.Draw.Event.DELETED, event => {
    const deletedIds = [];

    event.layers.eachLayer(layer => {
      if (layer.options.territoryId) {
        deletedIds.push(layer.options.territoryId);
      }
    });

    window.RPApp.territories = window.RPApp.territories.filter(
      territory => !deletedIds.includes(territory.id)
    );

    refreshEditor();
    editorStatus("Territoire supprimé.");
  });

  renderTerritoryLayers();
}

function startTerritoryDrawing() {
  const map = window.RPApp.map();

  if (!map) {
    editorStatus("La carte n'est pas encore disponible.", true);
    return;
  }

  setupTerritoryDrawing();

  if (window.L && L.Draw && L.Draw.Polygon) {
    const drawer = new L.Draw.Polygon(map, {
      allowIntersection: false,
      shapeOptions: {
        color: "#f052b5",
        fillColor: "#f052b5",
        fillOpacity: 0.2
      }
    });

    drawer.enable();
    editorStatus("Dessine ton territoire en cliquant sur la carte. Termine avec un double-clic.");
  }
}

function renderTerritoryLayers() {
  if (!territoryFeatureGroup) return;

  territoryFeatureGroup.clearLayers();

  window.RPApp.territories.forEach(territory => {
    const gang = window.RPApp.gangs.find(
      item => item.id === territory.gang_id
    );

    if (!gang || !Array.isArray(territory.polygone)) return;

    const points = territory.polygone.map(point => [
      -Number(point[1]),
      Number(point[0])
    ]);

    const layer = L.polygon(points, {
      color: gang.couleur || "#f052b5",
      fillColor: gang.couleur || "#f052b5",
      fillOpacity: 0.2,
      weight: 3,
      territoryId: territory.id
    });

    layer.bindTooltip(editorEscape(territory.nom || gang.nom));
    territoryFeatureGroup.addLayer(layer);
  });
}

function renderEditorTerritories() {
  const container = document.getElementById("editor-territories-list");
  if (!container) return;

  container.innerHTML = window.RPApp.territories.map(territory => {
    const gang = window.RPApp.gangs.find(
      item => item.id === territory.gang_id
    );

    return `
      <div class="gang-card">
        <strong>${editorEscape(territory.nom || "Territoire sans nom")}</strong>
        <p>Groupe : ${editorEscape(gang?.nom || "Inconnu")}</p>
        <button class="danger" data-delete-territory="${editorEscape(territory.id)}">
          Supprimer
        </button>
      </div>
    `;
  }).join("") || "<p>Aucun territoire enregistré.</p>";

  container.querySelectorAll("[data-delete-territory]").forEach(button => {
    button.addEventListener("click", () => {
      const id = button.dataset.deleteTerritory;

      if (!confirm("Supprimer ce territoire ?")) return;

      window.RPApp.territories =
        window.RPApp.territories.filter(item => item.id !== id);

      renderTerritoryLayers();
      refreshEditor();
      editorStatus("Territoire supprimé.");
    });
  });

  renderTerritoryLayers();
}

/* =========================================================
   EXPORT JSON
   ========================================================= */

function downloadJSON(filename, data) {
  const blob = new Blob(
    [JSON.stringify(data, null, 2)],
    { type: "application/json;charset=utf-8" }
  );

  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");

  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();

  URL.revokeObjectURL(url);
}

function exportAllData() {
  const data = getEditorData();

  downloadJSON("locations.json", data.locations);
  setTimeout(() => downloadJSON("territories.json", data.territories), 250);
  setTimeout(() => downloadJSON("gangs.json", data.gangs), 500);
  setTimeout(() => downloadJSON("cities.json", data.cities), 750);

  editorStatus("Export lancé : vérifie les quatre fichiers téléchargés.");
}

/* =========================================================
   IMPORT JSON
   ========================================================= */

async function importDataFile(event) {
  const file = event.target.files?.[0];
  if (!file) return;

  try {
    const text = await file.text();
    const data = JSON.parse(text);

    if (!Array.isArray(data)) {
      throw new Error("Le fichier doit contenir une liste JSON.");
    }

    const target = prompt(
      "Quel type de données veux-tu importer ?\n" +
      "Réponds par : locations, territories, gangs ou cities",
      file.name.replace(".json", "")
    );

    if (!target) return;

    if (!["locations", "territories", "gangs", "cities"].includes(target)) {
      throw new Error("Type de fichier non reconnu.");
    }

    if (target === "locations") window.RPApp.locations = data;
    if (target === "territories") window.RPApp.territories = data;
    if (target === "gangs") window.RPApp.gangs = data;
    if (target === "cities") window.RPApp.cities = data;

    refreshEditor();
    editorStatus("Import réussi : " + file.name);
  } catch (error) {
    console.error(error);
    editorStatus("Import impossible : " + error.message, true);
    alert("Impossible d'importer ce fichier JSON : " + error.message);
  }

  event.target.value = "";
}

/* =========================================================
   RÉINITIALISATION LOCALE
   ========================================================= */

function resetLocalData() {
  if (!confirm(
    "Attention : cette action efface les données enregistrées localement dans cet éditeur. Continuer ?"
  )) return;

  localStorage.removeItem(EDITOR_STORAGE_KEY);

  alert(
    "Les données locales ont été effacées. Recharge la page pour recharger les fichiers JSON du dépôt."
  );

  window.location.reload();
}

/* =========================================================
   DÉMARRAGE DE L'ÉDITEUR
   ========================================================= */

async function initializeEditor() {
  // Attend que l'application principale ait fini de charger ses données.
  let attempts = 0;

  while (
    (!window.RPApp || !window.RPApp.map()) &&
    attempts < 50
  ) {
    await new Promise(resolve => setTimeout(resolve, 200));
    attempts++;
  }

  if (!window.RPApp) {
    console.error("Application principale introuvable.");
    return;
  }

  // Attend également les données chargées depuis les fichiers JSON.
  while (
    window.RPApp.locations.length === 0 &&
    attempts < 70
  ) {
    await new Promise(resolve => setTimeout(resolve, 200));
    attempts++;
  }

  restoreEditorData();
  buildEditorInterface();
  setupEditorAccess();
  setupTerritoryDrawing();

  console.log("Carte RP : éditeur initialisé.");
}

document.addEventListener("DOMContentLoaded", initializeEditor);
