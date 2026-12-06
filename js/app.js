
/* =========================================================
   CARTE RP — APPLICATION PRINCIPALE
   Carte, lieux, filtres, recherche, territoires et favoris
   ========================================================= */

const CONFIG = {
  mapDataUrl: "https://fbritoferreira.github.io/gta6",
  tilesUrl: "https://fbritoferreira.github.io/gta6/tiles/night/{z}/{z},{y},{x}.webp",
  defaultCenter: [-512, 512],
  defaultZoom: 0,
  maxZoom: 7
};

const DEMO_LOCATIONS = [
  {
    id: "demo-hotel",
    nom: "Hôtel de démonstration",
    type: "hotel",
    ville: "Vice City",
    coords: [480, 480],
    description: "Lieu fictif de démonstration pour les scènes RP.",
    gang_id: "",
    image: "",
    credit: "",
    tags: ["Démo", "Hôtel"]
  },
  {
    id: "demo-garage",
    nom: "Garage de démonstration",
    type: "garage",
    ville: "Vice City",
    coords: [520, 450],
    description: "Garage fictif à personnaliser.",
    gang_id: "",
    image: "",
    credit: "",
    tags: ["Démo", "Garage"]
  },
  {
    id: "demo-maison",
    nom: "Maison de démonstration",
    type: "maison",
    ville: "Leonida Keys",
    coords: [580, 420],
    description: "Maison fictive à remplacer par tes propres données.",
    gang_id: "",
    image: "",
    credit: "",
    tags: ["Démo", "Maison"]
  },
  {
    id: "demo-entrepot",
    nom: "Entrepôt de démonstration",
    type: "entrepot",
    ville: "Port Gellhorn",
    coords: [420, 540],
    description: "Entrepôt fictif pour les activités RP.",
    gang_id: "",
    image: "",
    credit: "",
    tags: ["Démo", "Entrepôt"]
  },
  {
    id: "demo-repere",
    nom: "Repère de démonstration",
    type: "repere_gang",
    ville: "Vice City",
    coords: [550, 550],
    description: "Repère fictif. Aucun territoire réel n'est représenté.",
    gang_id: "demo-gang",
    image: "",
    credit: "",
    tags: ["Démo", "Gang"]
  }
];

const DEMO_GANGS = [
  {
    id: "demo-gang",
    nom: "Gang de démonstration",
    type: "gang",
    couleur: "#f052b5",
    description: "Groupe fictif à personnaliser."
  },
  {
    id: "demo-mc",
    nom: "MC de démonstration",
    type: "mc",
    couleur: "#45d9e8",
    description: "Club fictif à personnaliser."
  },
  {
    id: "demo-gang-2",
    nom: "Second gang de démonstration",
    type: "gang",
    couleur: "#ff9854",
    description: "Groupe fictif à personnaliser."
  }
];

const DEMO_TERRITORIES = [
  {
    id: "demo-territory-1",
    gang_id: "demo-gang",
    nom: "Territoire démo 1",
    polygone: [[450, 450], [490, 450], [490, 490], [450, 490]]
  },
  {
    id: "demo-territory-2",
    gang_id: "demo-mc",
    nom: "Territoire démo 2",
    polygone: [[540, 390], [590, 390], [590, 430], [540, 430]]
  },
  {
    id: "demo-territory-3",
    gang_id: "demo-gang-2",
    nom: "Territoire démo 3",
    polygone: [[390, 520], [430, 520], [430, 560], [390, 560]]
  }
];

const TYPE_LABELS = {
  hotel: "Hôtel",
  batiment: "Bâtiment",
  garage: "Garage",
  maison: "Maison",
  entrepot: "Entrepôt",
  repere_gang: "Repère de gang",
  repere_mc: "Repère de MC"
};

const TYPE_COLORS = {
  hotel: "#ffd166",
  batiment: "#8b5cf6",
  garage: "#45d9e8",
  maison: "#63dfa8",
  entrepot: "#ff9854",
  repere_gang: "#f052b5",
  repere_mc: "#45d9e8"
};

let locations = [];
let gangs = [];
let territories = [];
let cities = [];

let map = null;
let markerLayer = null;
let territoryLayer = null;

let visibleMarkers = true;
let visibleTerritories = true;

let selectedTypes = new Set(
  Object.keys(TYPE_LABELS)
);

let selectedLocation = null;

const FAVORITES_KEY = "carte-rp-favorites";

/* =========================================================
   OUTILS
   ========================================================= */

function escapeHTML(value) {
  return String(value ?? "").replace(/[&<>"']/g, char => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#039;"
  })[char]);
}

function getFavoriteIds() {
  try {
    return JSON.parse(localStorage.getItem(FAVORITES_KEY) || "[]");
  } catch {
    return [];
  }
}

function saveFavoriteIds(ids) {
  localStorage.setItem(FAVORITES_KEY, JSON.stringify(ids));
}

function isFavorite(id) {
  return getFavoriteIds().includes(id);
}

function toggleFavorite(id) {
  const favorites = getFavoriteIds();
  const updated = favorites.includes(id)
    ? favorites.filter(item => item !== id)
    : [...favorites, id];

  saveFavoriteIds(updated);
  renderFavorites();

  if (selectedLocation && selectedLocation.id === id) {
    openLocationPanel(selectedLocation);
  }
}

function getGang(gangId) {
  return gangs.find(gang => gang.id === gangId);
}

function getTypeLabel(type) {
  return TYPE_LABELS[type] || "Autre lieu";
}

function normalizeLocation(place) {
  return {
    id: place.id || "lieu-" + Math.random().toString(36).slice(2, 10),
    nom: place.nom || place.name || "Lieu sans nom",
    type: place.type || place.kind || place.category || "batiment",
    ville: place.ville || place.city || place.district || place.area || "",
    coords: Array.isArray(place.coords)
      ? place.coords
      : [Number(place.x) || 0, Number(place.y) || 0],
    description: place.description || "",
    gang_id: place.gang_id || "",
    image: place.image || "",
    credit: place.credit || "",
    tags: Array.isArray(place.tags) ? place.tags : [],
    source: place.source || ""
  };
}

/* =========================================================
   CHARGEMENT DES DONNÉES JSON
   ========================================================= */

async function loadDataFile(path, fallback) {
  try {
    const response = await fetch(path, { cache: "no-cache" });

    if (!response.ok) {
      throw new Error("HTTP " + response.status);
    }

    const data = await response.json();

    if (!Array.isArray(data)) {
      throw new Error("Le fichier ne contient pas une liste JSON.");
    }

    return data;
  } catch (error) {
    console.warn("Chargement impossible pour " + path, error);
    return fallback;
  }
}

async function loadAllData() {
  const [loadedLocations, loadedGangs, loadedTerritories, loadedCities] =
    await Promise.all([
      loadDataFile("data/locations.json", DEMO_LOCATIONS),
      loadDataFile("data/gangs.json", DEMO_GANGS),
      loadDataFile("data/territories.json", DEMO_TERRITORIES),
      loadDataFile("data/cities.json", [])
    ]);

  locations = loadedLocations.map(normalizeLocation);
  gangs = loadedGangs;
  territories = loadedTerritories;
  cities = loadedCities;

  updateStatistics();
  populateFilters();
  renderLocations();
  renderGangList();
  renderFavorites();

  if (map) {
    renderMapLayers();
  }
}

/* =========================================================
   STATISTIQUES
   ========================================================= */

function updateStatistics() {
  const locationStat = document.getElementById("stat-locations");
  const territoryStat = document.getElementById("stat-territories");
  const gangStat = document.getElementById("stat-gangs");

  if (locationStat) locationStat.textContent = locations.length;
  if (territoryStat) territoryStat.textContent = territories.length;
  if (gangStat) gangStat.textContent = gangs.length;
}

/* =========================================================
   FILTRES
   ========================================================= */

function populateFilters() {
  const cityFilter = document.getElementById("city-filter");
  const gangFilter = document.getElementById("gang-filter");

  if (cityFilter) {
    const current = cityFilter.value;
    const cityNames = [
      ...new Set([
        ...cities.map(city => typeof city === "string" ? city : city.nom || city.name),
        ...locations.map(place => place.ville)
      ].filter(Boolean))
    ];

    cityFilter.innerHTML =
      '<option value="">Toutes les villes</option>' +
      cityNames.map(city =>
        `<option value="${escapeHTML(city)}">${escapeHTML(city)}</option>`
      ).join("");

    cityFilter.value = current;
  }

  if (gangFilter) {
    const current = gangFilter.value;

    gangFilter.innerHTML =
      '<option value="">Tous les groupes</option>' +
      gangs.map(gang =>
        `<option value="${escapeHTML(gang.id)}">${escapeHTML(gang.nom)}</option>`
      ).join("");

    gangFilter.value = current;
  }
}

function getFilteredLocations() {
  const search = (
    document.getElementById("search")?.value || ""
  ).trim().toLowerCase();

  const city = document.getElementById("city-filter")?.value || "";
  const gang = document.getElementById("gang-filter")?.value || "";

  return locations.filter(place => {
    const text = [
      place.nom,
      place.type,
      place.ville,
      place.description,
      place.gang_id,
      ...(place.tags || [])
    ].join(" ").toLowerCase();

    return (
      selectedTypes.has(place.type) &&
      (!city || place.ville === city) &&
      (!gang || place.gang_id === gang) &&
      text.includes(search)
    );
  });
}

function setupFilters() {
  document.querySelectorAll(".type-filter").forEach(input => {
    input.addEventListener("change", () => {
      if (input.checked) {
        selectedTypes.add(input.value);
      } else {
        selectedTypes.delete(input.value);
      }

      refreshDisplay();
    });
  });

  ["search", "city-filter", "gang-filter"].forEach(id => {
    document.getElementById(id)?.addEventListener(
      id === "search" ? "input" : "change",
      refreshDisplay
    );
  });

  document.getElementById("reset-filters")?.addEventListener("click", () => {
    selectedTypes = new Set(Object.keys(TYPE_LABELS));

    document.querySelectorAll(".type-filter").forEach(input => {
      input.checked = true;
    });

    const search = document.getElementById("search");
    const city = document.getElementById("city-filter");
    const gang = document.getElementById("gang-filter");

    if (search) search.value = "";
    if (city) city.value = "";
    if (gang) gang.value = "";

    refreshDisplay();
  });

  document.getElementById("toggle-markers")?.addEventListener("change", event => {
    visibleMarkers = event.target.checked;
    if (markerLayer) {
      visibleMarkers ? map.addLayer(markerLayer) : map.removeLayer(markerLayer);
    }
  });

  document.getElementById("toggle-territories")?.addEventListener("change", event => {
    visibleTerritories = event.target.checked;
    if (territoryLayer) {
      visibleTerritories
        ? map.addLayer(territoryLayer)
        : map.removeLayer(territoryLayer);
    }
  });
}

function refreshDisplay() {
  renderLocations();
  renderMapMarkers();
}

/* =========================================================
   AFFICHAGE DES LIEUX
   ========================================================= */

function renderLocations() {
  const container = document.getElementById("places");
  const count = document.getElementById("count");

  if (!container) return;

  const filtered = getFilteredLocations();

  if (count) {
    count.textContent = filtered.length + (filtered.length > 1 ? " lieux" : " lieu");
  }

  if (filtered.length === 0) {
    container.innerHTML = '<p class="empty-state">Aucun lieu ne correspond à ta recherche.</p>';
    return;
  }

  container.innerHTML = filtered.map(place => {
    const gang = getGang(place.gang_id);
    const favorite = isFavorite(place.id);

    return `
      <article class="place-card">
        ${
          place.image
            ? `<img src="${escapeHTML(place.image)}" alt="${escapeHTML(place.nom)}" loading="lazy">`
            : `<div class="place-card-content"><span class="tag">📍 ${escapeHTML(getTypeLabel(place.type))}</span></div>`
        }
        <div class="place-card-content">
          <h3>${escapeHTML(place.nom)}</h3>
          <p>${escapeHTML(place.ville || "Ville non renseignée")}</p>
          <p>${escapeHTML(place.description || "Aucune description.")}</p>
          ${gang ? `<p>Groupe : ${escapeHTML(gang.nom)}</p>` : ""}
          <div class="tags">
            ${(place.tags || []).map(tag => `<span>${escapeHTML(tag)}</span>`).join("")}
          </div>
          <div class="editor-actions">
            <button class="secondary" data-open-place="${escapeHTML(place.id)}">Voir sur la carte</button>
            <button class="secondary" data-favorite="${escapeHTML(place.id)}">${favorite ? "★ Favori" : "☆ Favori"}</button>
          </div>
        </div>
      </article>
    `;
  }).join("");

  container.querySelectorAll("[data-open-place]").forEach(button => {
    button.addEventListener("click", () => {
      focusLocation(button.dataset.openPlace);
    });
  });

  container.querySelectorAll("[data-favorite]").forEach(button => {
    button.addEventListener("click", () => {
      toggleFavorite(button.dataset.favorite);
    });
  });
}

/* =========================================================
   FICHE LATÉRALE
   ========================================================= */

function openLocationPanel(place) {
  const panel = document.getElementById("place-panel");
  const content = document.getElementById("panel-content");

  if (!panel || !content) return;

  selectedLocation = place;

  const gang = getGang(place.gang_id);
  const favorite = isFavorite(place.id);

  content.innerHTML = `
    <h2>${escapeHTML(place.nom)}</h2>
    <p class="tag">${escapeHTML(getTypeLabel(place.type))}</p>
    ${place.image ? `<img src="${escapeHTML(place.image)}" alt="${escapeHTML(place.nom)}">` : ""}
    <p><strong>Ville / quartier :</strong> ${escapeHTML(place.ville || "Non renseigné")}</p>
    <p><strong>Description :</strong> ${escapeHTML(place.description || "Aucune description.")}</p>
    ${gang ? `<p><strong>Groupe :</strong> ${escapeHTML(gang.nom)}</p>` : ""}
    ${place.credit ? `<p><strong>Crédit photo :</strong> ${escapeHTML(place.credit)}</p>` : ""}
    <div class="tags">${(place.tags || []).map(tag => `<span>${escapeHTML(tag)}</span>`).join("")}</div>
    <button class="secondary" id="panel-favorite">${favorite ? "★ Retirer des favoris" : "☆ Ajouter aux favoris"}</button>
    <button class="secondary" id="share-place">Copier le lien du lieu</button>
  `;

  panel.classList.add("open");

  document.getElementById("panel-favorite")?.addEventListener("click", () => {
    toggleFavorite(place.id);
  });

  document.getElementById("share-place")?.addEventListener("click", async () => {
    const url = new URL(window.location.href);
    url.searchParams.set("place", place.id);

    try {
      await navigator.clipboard.writeText(url.toString());
      alert("Lien du lieu copié !");
    } catch {
      prompt("Copie ce lien :", url.toString());
    }
  });
}

function setupPanel() {
  document.getElementById("close-panel")?.addEventListener("click", () => {
    document.getElementById("place-panel")?.classList.remove("open");
  });
}

/* =========================================================
   CARTE LEAFLET
   ========================================================= */

function initializeMap() {
  const mapElement = document.getElementById("map");
  if (!mapElement || typeof L === "undefined") return;

  map = L.map("map", {
    crs: L.CRS.Simple,
    minZoom: 0,
    maxZoom: CONFIG.maxZoom,
    maxBounds: [
      [-1024, 0],
      [0, 1024]
    ],
    maxBoundsViscosity: 0.8
  });

  map.setView(CONFIG.defaultCenter, CONFIG.defaultZoom);

  L.tileLayer(CONFIG.tilesUrl, {
    tileSize: 256,
    minZoom: 0,
    maxNativeZoom: 5,
    maxZoom: CONFIG.maxZoom,
    noWrap: true,
    attribution:
      '<a href="https://github.com/fbritoferreira/gta6" target="_blank" rel="noopener">Open GTA 6 Map</a> · CC BY 4.0'
  }).addTo(map);

  markerLayer = L.layerGroup().addTo(map);
  territoryLayer = L.layerGroup().addTo(map);

  map.whenReady(() => {
    renderMapLayers();
    setTimeout(() => map.invalidateSize(), 200);
  });

  window.addEventListener("resize", () => {
    map.invalidateSize();
  });
}

function renderMapLayers() {
  renderMapMarkers();
  renderTerritories();
}

function renderMapMarkers() {
  if (!map || !markerLayer) return;

  markerLayer.clearLayers();

  if (!visibleMarkers) return;

  getFilteredLocations().forEach(place => {
    const [x, y] = place.coords.map(Number);

    if (!Number.isFinite(x) || !Number.isFinite(y)) return;

    const color = TYPE_COLORS[place.type] || "#8b5cf6";

    const marker = L.circleMarker([-y, x], {
      radius: 7,
      color: color,
      fillColor: color,
      fillOpacity: 0.95,
      weight: 2
    });

    marker.bindTooltip(escapeHTML(place.nom));
    marker.on("click", () => openLocationPanel(place));
    marker.addTo(markerLayer);
  });
}

function renderTerritories() {
  if (!map || !territoryLayer) return;

  territoryLayer.clearLayers();

  if (!visibleTerritories) return;

  territories.forEach(territory => {
    const gang = getGang(territory.gang_id);
    if (!gang || !Array.isArray(territory.polygone)) return;

    const points = territory.polygone.map(point => [-Number(point[1]), Number(point[0])]);

    const polygon = L.polygon(points, {
      color: gang.couleur || "#8b5cf6",
      fillColor: gang.couleur || "#8b5cf6",
      fillOpacity: 0.2,
      weight: 3
    });

    polygon.bindTooltip(
      escapeHTML(territory.nom || gang.nom),
      { permanent: false }
    );

    polygon.on("mouseover", () => {
      polygon.setStyle({ fillOpacity: 0.38, weight: 5 });
    });

    polygon.on("mouseout", () => {
      polygon.setStyle({ fillOpacity: 0.2, weight: 3 });
    });

    polygon.on("click", () => {
      const gangPlaces = locations.filter(place => place.gang_id === gang.id);

      const content = document.getElementById("panel-content");
      const panel = document.getElementById("place-panel");

      if (!content || !panel) return;

      selectedLocation = null;

      content.innerHTML = `
        <h2>${escapeHTML(gang.nom)}</h2>
        <p class="tag">${gang.type === "mc" ? "Motorcycle Club" : "Gang"}</p>
        <p>${escapeHTML(gang.description || "")}</p>
        <h3>Lieux associés (${gangPlaces.length})</h3>
        ${gangPlaces.map(place =>
          `<p><button class="secondary" data-territory-place="${escapeHTML(place.id)}">${escapeHTML(place.nom)}</button></p>`
        ).join("") || "<p>Aucun lieu associé.</p>"}
      `;

      panel.classList.add("open");

      content.querySelectorAll("[data-territory-place]").forEach(button => {
        button.addEventListener("click", () => {
          focusLocation(button.dataset.territoryPlace);
        });
      });
    });

    polygon.addTo(territoryLayer);
  });
}

function focusLocation(id) {
  const place = locations.find(item => item.id === id);
  if (!place || !map) return;

  const [x, y] = place.coords.map(Number);

  map.setView([-y, x], Math.max(map.getZoom(), 3), {
    animate: true
  });

  openLocationPanel(place);
}

/* =========================================================
   LISTE DES GANGS / MC
   ========================================================= */

function renderGangList() {
  const container = document.getElementById("gang-list");
  if (!container) return;

  container.innerHTML = gangs.map(gang => {
    const count = locations.filter(place => place.gang_id === gang.id).length;

    return `
      <article class="gang-card">
        <h3><span class="gang-color" style="background:${escapeHTML(gang.couleur || "#8b5cf6")}"></span>${escapeHTML(gang.nom)}</h3>
        <p>${gang.type === "mc" ? "Motorcycle Club" : "Gang"}</p>
        <p>${escapeHTML(gang.description || "")}</p>
        <p>${count} lieu(x) associé(s)</p>
      </article>
    `;
  }).join("");

  const legend = document.getElementById("legend-items");

  if (legend) {
    legend.innerHTML = gangs.map(gang => `
      <span>
        <span class="gang-color" style="background:${escapeHTML(gang.couleur || "#8b5cf6")}"></span>
        ${escapeHTML(gang.nom)}
      </span>
    `).join("");
  }
}

/* =========================================================
   FAVORIS
   ========================================================= */

function renderFavorites() {
  const container = document.getElementById("favorites-list");
  if (!container) return;

  const favorites = getFavoriteIds()
    .map(id => locations.find(place => place.id === id))
    .filter(Boolean);

  if (favorites.length === 0) {
    container.innerHTML = '<p class="empty-state">Tu n’as pas encore de favoris.</p>';
    return;
  }

  container.innerHTML = favorites.map(place => `
    <article class="favorite-card">
      <h3>${escapeHTML(place.nom)}</h3>
      <p>${escapeHTML(place.ville)}</p>
      <button class="secondary" data-favorite-open="${escapeHTML(place.id)}">Voir le lieu</button>
      <button class="secondary" data-favorite-remove="${escapeHTML(place.id)}">Retirer</button>
    </article>
  `).join("");

  container.querySelectorAll("[data-favorite-open]").forEach(button => {
    button.addEventListener("click", () => focusLocation(button.dataset.favoriteOpen));
  });

  container.querySelectorAll("[data-favorite-remove]").forEach(button => {
    button.addEventListener("click", () => toggleFavorite(button.dataset.favoriteRemove));
  });
}

/* =========================================================
   RECHERCHE RAPIDE
   ========================================================= */

function setupSearchResults() {
  const input = document.getElementById("search");
  const results = document.getElementById("search-results");

  if (!input || !results) return;

  input.addEventListener("input", () => {
    const query = input.value.trim().toLowerCase();

    if (!query) {
      results.innerHTML = "";
      return;
    }

    const matches = locations.filter(place =>
      [place.nom, place.ville, place.description, place.type]
        .join(" ")
        .toLowerCase()
        .includes(query)
    ).slice(0, 8);

    results.innerHTML = matches.map(place => `
      <button type="button" data-search-place="${escapeHTML(place.id)}">
        ${escapeHTML(place.nom)} — ${escapeHTML(place.ville)}
      </button>
    `).join("");

    results.querySelectorAll("[data-search-place]").forEach(button => {
      button.addEventListener("click", () => {
        focusLocation(button.dataset.searchPlace);
        results.innerHTML = "";
      });
    });
  });
}

/* =========================================================
   NAVIGATION ET LIENS
   ========================================================= */

function setupNavigation() {
  const links = document.querySelectorAll(".nav-link");

  function updateNavigation() {
    let current = "";

    document.querySelectorAll("main section[id]").forEach(section => {
      if (section.getBoundingClientRect().top <= 160) {
        current = section.id;
      }
    });

    links.forEach(link => {
      link.classList.toggle(
        "active",
        link.getAttribute("href") === "#" + current
      );
    });
  }

  window.addEventListener("scroll", updateNavigation);
  updateNavigation();
}

/* =========================================================
   OUVERTURE D'UN LIEU PARTAGÉ PAR URL
   ========================================================= */

function openSharedLocation() {
  const id = new URLSearchParams(window.location.search).get("place");
  if (!id) return;

  const place = locations.find(item => item.id === id);
  if (place) {
    setTimeout(() => focusLocation(id), 400);
  }
}

/* =========================================================
   INTERFACE PUBLIQUE POUR L'ÉDITEUR
   ========================================================= */

window.RPApp = {
  get locations() {
    return locations;
  },
  set locations(value) {
    locations = value.map(normalizeLocation);
    refreshAfterEdit();
  },
  get gangs() {
    return gangs;
  },
  set gangs(value) {
    gangs = value;
    refreshAfterEdit();
  },
  get territories() {
    return territories;
  },
  set territories(value) {
    territories = value;
    refreshAfterEdit();
  },
  get cities() {
    return cities;
  },
  set cities(value) {
    cities = value;
    refreshAfterEdit();
  },
  refresh: refreshAfterEdit,
  focusLocation,
  openLocationPanel,
  map: () => map
};

function refreshAfterEdit() {
  updateStatistics();
  populateFilters();
  renderLocations();
  renderGangList();
  renderFavorites();
  renderMapLayers();
}

/* =========================================================
   DÉMARRAGE
   ========================================================= */

async function startApp() {
  setupFilters();
  setupPanel();
  setupSearchResults();
  setupNavigation();

  initializeMap();

  await loadAllData();

  openSharedLocation();

  console.log("Carte RP : application initialisée.");
}

document.addEventListener("DOMContentLoaded", startApp);
