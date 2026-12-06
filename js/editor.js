
(() => {
  "use strict";

  let waitingForMapClick = false;
  let locations = [];

  const $ = id => document.getElementById(id);

  function getApp() {
    return window.RPApp;
  }

  function saveLocations() {
    const app = getApp();
    if (!app) return;

    localStorage.setItem("rp-locations", JSON.stringify(locations));
    app.locations = locations;

    const status = $("save-status");
    if (status) status.textContent = "Modifications enregistrées sur cet appareil.";
  }

  function showForm() {
    const container = $("editor-form-container");
    if (!container) return;

    container.innerHTML = `
      <div class="editor-form" style="
        max-width:650px;
        padding:20px;
        margin:20px 0;
        border:1px solid #38384e;
        border-radius:12px;
        background:#19192b;
      ">
        <h3>Nouveau lieu</h3>
        <p style="color:#aaa8c2;font-size:13px">
          Remplis les informations, puis clique sur un emplacement de la carte.
        </p>

        <label style="display:block;margin:14px 0 6px">Nom du lieu</label>
        <input id="new-place-name" type="text" placeholder="Ex : Garage de Vice City" style="
          width:100%;padding:12px;border-radius:8px;
          border:1px solid #38384e;background:#10101e;color:white;
        ">

        <label style="display:block;margin:14px 0 6px">Catégorie</label>
        <select id="new-place-type" style="
          width:100%;padding:12px;border-radius:8px;
          border:1px solid #38384e;background:#10101e;color:white;
        ">
          <option value="batiment">Bâtiment</option>
          <option value="hotel">Hôtel</option>
          <option value="garage">Garage</option>
          <option value="maison">Maison</option>
          <option value="entrepot">Entrepôt</option>
        </select>

        <label style="display:block;margin:14px 0 6px">Ville / secteur</label>
        <input id="new-place-city" type="text" placeholder="Ex : Vice City" style="
          width:100%;padding:12px;border-radius:8px;
          border:1px solid #38384e;background:#10101e;color:white;
        ">

        <label style="display:block;margin:14px 0 6px">Description</label>
        <textarea id="new-place-description" rows="3" placeholder="Informations sur le lieu..." style="
          width:100%;padding:12px;border-radius:8px;
          border:1px solid #38384e;background:#10101e;color:white;
          resize:vertical;
        "></textarea>

        <div style="display:flex;gap:10px;flex-wrap:wrap;margin-top:18px">
          <button id="choose-place-position" class="primary-button" type="button">
            Choisir sur la carte
          </button>
          <button id="cancel-new-place" class="secondary-button" type="button">
            Annuler
          </button>
        </div>

        <p id="position-message" style="color:#45d9e8;font-size:13px"></p>
      </div>
    `;

    $("cancel-new-place").addEventListener("click", () => {
      waitingForMapClick = false;
      container.innerHTML = "";
    });

    $("choose-place-position").addEventListener("click", () => {
      const name = $("new-place-name").value.trim();

      if (!name) {
        $("position-message").textContent = "Indique d'abord le nom du lieu.";
        return;
      }

      waitingForMapClick = true;
      $("position-message").textContent =
        "Clique maintenant à l'emplacement souhaité sur la carte.";
    });
  }

  function handleMapClick(event) {
    if (!waitingForMapClick) return;

    const name = $("new-place-name")?.value.trim();
    const type = $("new-place-type")?.value || "batiment";
    const city = $("new-place-city")?.value.trim() || "";
    const description = $("new-place-description")?.value.trim() || "";

    if (!name) {
      waitingForMapClick = false;
      return;
    }

    const place = {
      id: `place-${Date.now()}`,
      nom: name,
      type,
      ville: city,
      description,
      coordinates: [
        Math.round(event.latlng.lng * 100) / 100,
        Math.round(-event.latlng.lat * 100) / 100
      ]
    };

    locations.push(place);
    saveLocations();

    waitingForMapClick = false;

    const container = $("editor-form-container");
    if (container) container.innerHTML = "";

    renderLocationList();

    const app = getApp();
    app?.focusLocation(place);

    const status = $("save-status");
    if (status) status.textContent = `Lieu « ${name} » ajouté et enregistré localement.`;
  }

  function renderLocationList() {
    const container = $("editor-form-container");
    if (!container) return;

    let list = $("editor-location-list");

    if (!list) {
      list = document.createElement("div");
      list.id = "editor-location-list";
      container.appendChild(list);
    }

    list.innerHTML = `
      <h3 style="margin-top:25px">Lieux enregistrés (${locations.length})</h3>
      <div id="editor-location-items"></div>
    `;

    const items = $("editor-location-items");

    locations.forEach(place => {
      const row = document.createElement("div");
      row.style.cssText = `
        display:flex;align-items:center;justify-content:space-between;
        gap:12px;padding:12px;margin:8px 0;
        background:#19192b;border:1px solid #38384e;border-radius:9px;
      `;

      const info = document.createElement("div");
      const title = document.createElement("strong");
      title.textContent = place.nom || place.name || "Lieu sans nom";

      const detail = document.createElement("p");
      detail.style.cssText = "margin:5px 0 0;color:#aaa8c2;font-size:12px";
      detail.textContent = `${place.type || "batiment"} · ${place.ville || "Ville inconnue"}`;

      info.append(title, detail);

      const remove = document.createElement("button");
      remove.type = "button";
      remove.textContent = "Supprimer";
      remove.className = "secondary-button";
      remove.style.color = "#ff8a9b";

      remove.addEventListener("click", () => {
        if (!confirm(`Supprimer « ${title.textContent} » ?`)) return;

        locations = locations.filter(item => item.id !== place.id);
        saveLocations();
        renderLocationList();
      });

      row.append(info, remove);
      items.appendChild(row);
    });
  }

  function exportLocations() {
    const file = new Blob(
      [JSON.stringify(locations, null, 2)],
      { type: "application/json" }
    );

    const url = URL.createObjectURL(file);
    const link = document.createElement("a");

    link.href = url;
    link.download = "locations.json";
    link.click();

    URL.revokeObjectURL(url);
  }

  function importLocations(file) {
    const reader = new FileReader();

    reader.onload = () => {
      try {
        const imported = JSON.parse(reader.result);

        if (!Array.isArray(imported)) {
          throw new Error("Le fichier doit contenir une liste de lieux.");
        }

        locations = imported;
        saveLocations();
        renderLocationList();

        alert("Importation terminée !");
      } catch (error) {
        alert("Impossible d'importer ce fichier JSON : " + error.message);
      }
    };

    reader.readAsText(file);
  }

  function initialize() {
    const app = getApp();

    if (!app || !app.map) {
      setTimeout(initialize, 300);
      return;
    }

    locations = [...app.locations];

    $("add-location")?.addEventListener("click", showForm);
    $("export-data")?.addEventListener("click", exportLocations);

    $("import-data")?.addEventListener("change", event => {
      const file = event.target.files?.[0];
      if (file) importLocations(file);
      event.target.value = "";
    });

    app.map.on("click", handleMapClick);

    const drawButton = $("draw-territory");
    if (drawButton) {
      drawButton.style.display = "none";
    }

    renderLocationList();
  }

  document.addEventListener("DOMContentLoaded", initialize);
})();
