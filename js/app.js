
(() => {
  "use strict";

  const TILE_URL = "https://fbritoferreira.github.io/gta6/tiles/night/{z}/{z},{y},{x}.webp";

  const COLORS = {
    hotel: "#f052b5",
    batiment: "#45d9e8",
    garage: "#ff9854",
    maison: "#a68aff",
    entrepot: "#f4d35e",
    repere_gang: "#f052b5",
    repere_mc: "#45d9e8"
  };

  const ICONS = {
    hotel: "🏨",
    batiment: "🏢",
    garage: "🔧",
    maison: "🏠",
    entrepot: "📦",
    repere_gang: "📍",
    repere_mc: "📍"
  };

  const DEMO_LOCATIONS = [
    {
      id: "demo-hotel",
      nom: "Hôtel de démonstration",
      type: "hotel",
      ville: "Vice City",
      description: "Lieu fictif à personnaliser.",
      coordinates: [470, 470],
      tags: ["hôtel", "hébergement"]
    },
    {
      id: "demo-building",
      nom: "Bâtiment de démonstration",
      type: "batiment",
      ville: "Vice City",
      description: "Bâtiment fictif à personnaliser.",
      coordinates: [500, 480],
      tags: ["bâtiment"]
    },
    {
      id: "demo-garage",
      nom: "Garage de démonstration",
      type: "garage",
      ville: "Port Gellhorn",
      description: "Garage fictif à personnaliser.",
      coordinates: [530, 450],
      tags: ["garage", "mécanique"]
    },
    {
      id: "demo-house",
      nom: "Maison de démonstration",
      type: "maison",
      ville: "Leonida Keys",
      description: "Maison fictive à personnaliser.",
      coordinates: [440, 510],
      tags: ["maison"]
    },
    {
      id: "demo-warehouse",
      nom: "Entrepôt de démonstration",
      type: "entrepot",
      ville: "Grassrivers",
      description: "Entrepôt fictif à personnaliser.",
      coordinates: [550, 520],
      tags: ["entrepôt"]
    }
  ];

  let locations = [];
  let cities = [];
  let map = null;
  let markerLayer = null;
  let markers = [];
  let activeFilters = new Set(["hotel", "batiment", "garage", "maison", "entrepot"]);
  let activeCity = "";
  let searchTerm = "";
  let favorites = new Set(
    JSON.parse(localStorage.getItem("rp-favorites") || "[]")
  );

  function getCoordinates(place) {
    const coords = place.coordinates || place.coords || place.coordonnees;
    if (Array.isArray(coords) && coords.length >= 2) {
      return [Number(coords[0]), Number(coords[1])];
    }
    if (Number.isFinite(Number(place.x)) && Number.isFinite(Number(place.y))) {
      return [Number(place.x), Number(place.y)];
    }
    return null;
  }

  function getType(place) {
    const type = String(place.type || "batiment").toLowerCase();
    const aliases = {
      building: "batiment",
      hotel: "hotel",
      garage: "garage",
      house: "maison",
      warehouse: "entrepot",
      maison: "maison",
      bâtiment: "batiment",
      "bâtiment": "batiment",
      entrepôt: "entrepot"
    };
    return aliases[type] || type;
  }

  function getName(place) {
    return place.nom || place.name || "Lieu sans nom";
  }

  function getCity(place) {
    return place.ville || place.city || place.quartier || "";
  }

  function normalizePlace(place) {
    return {
      ...place,
      id: String(place.id || `lieu-${Math.random().toString(36).slice(2)}`),
      nom: getName(place),
      type: getType(place),
      ville: getCity(place),
      description: place.description || "",
      coordinates: getCoordinates(place)
    };
  }

  async function loadJson(path, fallback) {
    try {
      const response = await fetch(path);
      if (!response.ok) throw new Error("Fichier indisponible");
      const data = await response.json();
      return Array.isArray(data) ? data : fallback;
    } catch (error) {
      console.warn("Chargement impossible :", path, error);
      return fallback;
    }
  }

  function initializeMap() {
    const element = document.getElementById("map");
    if (!element || !window.L) {
      console.error("La carte ou Leaflet est introuvable.");
      return;
    }

    map = L.map(element, {
      crs: L.CRS.Simple,
      minZoom: -2,
      maxZoom: 3,
      zoomControl: true,
      attributionControl: false
    });

    L.tileLayer(TILE_URL, {
      minZoom: -2,
      maxZoom: 3,
      noWrap: true
    }).addTo(map);

    map.setView([-470, 470], -1);

    markerLayer = L.layerGroup().addTo(map);

    setTimeout(() => map.invalidateSize(), 300);
    window.addEventListener("resize", () => map.invalidateSize());
  }

  function makeMarker(place) {
    const coords = place.coordinates;
    if (!coords) return null;

    const type = place.type;
    const color = COLORS[type] || COLORS.batiment;
    const emoji = ICONS[type] || "📍";

    const icon = L.divIcon({
      className: "rp-marker-wrapper",
      html: `<div style="
        width:34px;height:34px;border-radius:50%;
        display:grid;place-items:center;
        background:#151526;border:2px solid ${color};
        box-shadow:0 0 15px ${color}99;
        font-size:17px;
      ">${emoji}</div>`,
      iconSize: [34, 34],
      iconAnchor: [17, 17]
    });

    const marker = L.marker([-coords[1], coords[0]], { icon });
    marker.bindTooltip(place.nom, {
      direction: "top",
      offset: [0, -16]
    });
    marker.on("click", () => openLocationPanel(place));

    return marker;
  }

  function matchesFilters(place) {
    if (!activeFilters.has(place.type)) return false;
    if (activeCity && place.ville !== activeCity) return false;

    if (searchTerm) {
      const text = [
        place.nom,
        place.ville,
        place.description,
        ...(Array.isArray(place.tags) ? place.tags : [])
      ].join(" ").toLowerCase();

      if (!text.includes(searchTerm)) return false;
    }

    return true;
  }

  function renderMarkers() {
    if (!markerLayer) return;

    markerLayer.clearLayers();
    markers = [];

    const visible = locations.filter(matchesFilters);

    visible.forEach(place => {
      const marker = makeMarker(place);
      if (marker) {
        marker.addTo(markerLayer);
        markers.push({ place, marker });
      }
    });

    const count = document.getElementById("count");
    if (count) count.textContent = `${visible.length} lieu(x)`;

    const stat = document.getElementById("stat-locations");
    if (stat) stat.textContent = locations.length;
  }

  function openLocationPanel(place) {
    const panel = document.getElementById("place-panel");
    const content = document.getElementById("panel-content");
    if (!panel || !content) return;

    const color = COLORS[place.type] || COLORS.batiment;
    const emoji = ICONS[place.type] || "📍";
    const favorite = favorites.has(place.id);

    content.innerHTML = `
      <div class="place-details">
        <div style="font-size:35px;margin-bottom:12px">${emoji}</div>
        <p style="color:${color};font-size:11px;text-transform:uppercase;letter-spacing:1px">
          ${escapeHtml(place.type)}
        </p>
        <h2>${escapeHtml(place.nom)}</h2>
        <p style="color:#aaa8c2">${escapeHtml(place.ville || "Ville non renseignée")}</p>
        <p>${escapeHtml(place.description || "Aucune description disponible.")}</p>
        ${place.photo ? `<img src="${escapeHtml(place.photo)}" alt="${escapeHtml(place.nom)}" style="width:100%;border-radius:9px;margin-top:12px">` : ""}
        <button id="favorite-place" class="primary-button" type="button">
          ${favorite ? "★ Retirer des favoris" : "☆ Ajouter aux favoris"}
        </button>
      </div>
    `;

    panel.classList.add("open");

    const button = document.getElementById("favorite-place");
    if (button) {
      button.addEventListener("click", () => {
        if (favorites.has(place.id)) favorites.delete(place.id);
        else favorites.add(place.id);

        localStorage.setItem("rp-favorites", JSON.stringify([...favorites]));
        openLocationPanel(place);
      });
    }
  }

  function escapeHtml(value) {
    return String(value).replace(/[&<>"']/g, character => ({
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#039;"
    })[character]);
  }

  function populateCities() {
    const select = document.getElementById("city-filter");
    if (!select) return;

    const names = new Set([
      ...cities.map(city => city.nom || city.name).filter(Boolean),
      ...locations.map(place => place.ville).filter(Boolean)
    ]);

    select.innerHTML = '<option value="">Toutes les villes</option>';

    [...names].sort().forEach(name => {
      const option = document.createElement("option");
      option.value = name;
      option.textContent = name;
      select.appendChild(option);
    });
  }

  function setupFilters() {
    document.querySelectorAll(".type-filter").forEach(input => {
      input.addEventListener("change", () => {
        if (input.checked) activeFilters.add(input.value);
        else activeFilters.delete(input.value);
        renderMarkers();
      });
    });

    const citySelect = document.getElementById("city-filter");
    if (citySelect) {
      citySelect.addEventListener("change", () => {
        activeCity = citySelect.value;
        renderMarkers();
      });
    }

    const reset = document.getElementById("reset-filters");
    if (reset) {
      reset.addEventListener("click", () => {
        activeFilters = new Set(["hotel", "batiment", "garage", "maison", "entrepot"]);
        activeCity = "";
        searchTerm = "";

        document.querySelectorAll(".type-filter").forEach(input => {
          input.checked = true;
        });

        if (citySelect) citySelect.value = "";

        const search = document.getElementById("search");
        if (search) search.value = "";

        renderMarkers();
        renderSearchResults([]);
      });
    }

    const close = document.getElementById("close-panel");
    if (close) {
      close.addEventListener("click", () => {
        document.getElementById("place-panel")?.classList.remove("open");
      });
    }
  }

  function renderSearchResults(results) {
    const container = document.getElementById("search-results");
    if (!container) return;

    container.innerHTML = "";

    results.slice(0, 8).forEach(place => {
      const button = document.createElement("button");
      button.type = "button";
      button.textContent = `${place.nom} — ${place.ville || "Ville inconnue"}`;
      button.style.cssText = "display:block;width:100%;padding:12px;text-align:left;background:transparent;color:white;border:0;border-bottom:1px solid #333;cursor:pointer";
      button.addEventListener("click", () => {
        focusLocation(place);
        container.innerHTML = "";
        const search = document.getElementById("search");
        if (search) search.value = place.nom;
      });
      container.appendChild(button);
    });
  }

  function setupSearch() {
    const search = document.getElementById("search");
    if (!search) return;

    search.addEventListener("input", () => {
      searchTerm = search.value.trim().toLowerCase();

      const results = locations.filter(place => {
        const text = `${place.nom} ${place.ville} ${place.description}`.toLowerCase();
        return text.includes(searchTerm);
      });

      renderSearchResults(searchTerm ? results : []);
      renderMarkers();
    });

    search.addEventListener("keydown", event => {
      if (event.key === "Escape") {
        search.value = "";
        searchTerm = "";
        renderSearchResults([]);
        renderMarkers();
      }
    });
  }

  function focusLocation(place) {
    if (!map || !place.coordinates) return;

    activeFilters.add(place.type);
    const filter = document.querySelector(`.type-filter[value="${place.type}"]`);
    if (filter) filter.checked = true;

    if (place.ville) {
      activeCity = "";
      const citySelect = document.getElementById("city-filter");
      if (citySelect) citySelect.value = "";
    }

    renderMarkers();
    map.setView([-place.coordinates[1], place.coordinates[0]], 0);

    openLocationPanel(place);
  }

  async function refresh() {
    const stored = localStorage.getItem("rp-locations");
    const raw = stored ? JSON.parse(stored) : await loadJson("data/locations.json", DEMO_LOCATIONS);

    locations = raw.map(normalizePlace);
    cities = await loadJson("data/cities.json", []);

    populateCities();
    renderMarkers();
  }

  function setupEditorButton() {
    const button = document.getElementById("admin-toggle");
    const section = document.getElementById("editor-section");

    if (!button || !section) return;

    button.addEventListener("click", () => {
      section.classList.toggle("hidden");
      section.scrollIntoView({ behavior: "smooth", block: "start" });
    });
  }

  async function start() {
    initializeMap();
    setupFilters();
    setupSearch();
    setupEditorButton();

    await refresh();

    window.RPApp = {
      get locations() { return locations; },
      set locations(value) {
        locations = value.map(normalizePlace);
        renderMarkers();
        populateCities();
      },
      get map() { return map; },
      refresh,
      focusLocation,
      openLocationPanel,
      renderMarkers
    };
  }

  document.addEventListener("DOMContentLoaded", start);
})();
