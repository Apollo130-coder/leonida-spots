
/* ==========================================
   LEONIDA SPOTS
   Version 4 - Carte et répertoire stabilisés
========================================== */

const DATA_BASE = "https://fbritoferreira.github.io/gta6";

/* ==========================================
   1. ÉLÉMENTS DE LA PAGE
========================================== */

const placesContainer = document.getElementById("places");
const searchInput = document.getElementById("search");
const countLabel = document.getElementById("count");

const filterButtons = document.querySelectorAll(".filter");
const navLinks = document.querySelectorAll(".nav-link");
const sections = document.querySelectorAll(
  "#accueil, #carte, #lieux, #favoris"
);

const placePanel = document.getElementById("place-panel");
const panelContent = document.getElementById("panel-content");
const closePanel = document.getElementById("close-panel");

let selectedCategory = "all";
let allMapPlaces = [];

/* ==========================================
   2. LIEUX DE DÉMONSTRATION DU RÉPERTOIRE
========================================== */

const demoPlaces = [
  {
    name: "Dominion Hotel",
    category: "hotel",
    district: "Vice City",
    description: "Hôtel de démonstration pour les scènes RP."
  },
  {
    name: "Exemple de restaurant",
    category: "restaurant",
    district: "Leonida",
    description: "Fiche provisoire."
  },
  {
    name: "Exemple de commerce",
    category: "shop",
    district: "Leonida",
    description: "Fiche provisoire."
  },
  {
    name: "Exemple de service",
    category: "service",
    district: "Leonida",
    description: "Fiche provisoire."
  }
];

/* ==========================================
   3. RÉPERTOIRE ET RECHERCHE
========================================== */

function displayPlaces() {
  if (!placesContainer) return;

  const search = searchInput
    ? searchInput.value.toLowerCase().trim()
    : "";

  const filteredPlaces = demoPlaces.filter(place => {
    const matchesCategory =
      selectedCategory === "all" ||
      place.category === selectedCategory;

    const searchableText = [
      place.name,
      place.district,
      place.description,
      place.category
    ].join(" ").toLowerCase();

    return matchesCategory &&
      searchableText.includes(search);
  });

  placesContainer.innerHTML = "";

  if (countLabel) {
    countLabel.textContent =
      filteredPlaces.length +
      (filteredPlaces.length > 1 ? " lieux" : " lieu");
  }

  if (filteredPlaces.length === 0) {
    placesContainer.textContent = "Aucun lieu trouvé.";
    return;
  }

  filteredPlaces.forEach(place => {
    const card = document.createElement("article");
    card.className = "place-card";

    const title = document.createElement("h3");
    title.textContent = place.name;

    const district = document.createElement("p");
    district.textContent = place.district;

    const description = document.createElement("p");
    description.textContent = place.description;

    const category = document.createElement("p");
    category.textContent = "Catégorie : " + place.category;

    card.append(title, district, description, category);
    placesContainer.appendChild(card);
  });
}

if (searchInput) {
  searchInput.addEventListener("input", displayPlaces);
}

filterButtons.forEach(button => {
  button.addEventListener("click", () => {
    selectedCategory = button.dataset.category || "all";

    filterButtons.forEach(item => {
      item.classList.remove("active");
    });

    button.classList.add("active");
    displayPlaces();
  });
});

/* ==========================================
   4. NAVIGATION
========================================== */

function updateNavigation() {
  let currentSection = "accueil";

  sections.forEach(section => {
    if (section.getBoundingClientRect().top <= 150) {
      currentSection = section.id;
    }
  });

  navLinks.forEach(link => {
    link.classList.toggle(
      "active",
      link.getAttribute("href") === "#" + currentSection
    );
  });
}

window.addEventListener("scroll", updateNavigation);

/* ==========================================
   5. PANNEAU DES FICHES
========================================== */

if (closePanel && placePanel) {
  closePanel.addEventListener("click", () => {
    placePanel.classList.remove("open");
  });
}

function addPanelText(label, value) {
  const element = document.createElement("p");
  element.className = "panel-description";
  element.textContent = label + value;
  panelContent.appendChild(element);
}

function openPlacePanel(place) {
  if (!placePanel || !panelContent) return;

  panelContent.innerHTML = "";

  const title = document.createElement("h2");
  title.className = "panel-title";
  title.textContent = place.name || "Lieu sans nom";

  const category = document.createElement("p");
  category.className = "panel-category";
  category.textContent =
    place.type ||
    place.kind ||
    place.category ||
    "Lieu référencé";

  panelContent.append(title, category);

  addPanelText(
    "Quartier : ",
    place.area || place.district || "Non renseigné"
  );

  addPanelText(
    "Description : ",
    place.description || "Aucune description vérifiée disponible."
  );

  addPanelText(
    "Accessibilité : ",
    "À vérifier"
  );

  if (
    Number.isFinite(Number(place.x)) &&
    Number.isFinite(Number(place.y))
  ) {
    addPanelText(
      "Coordonnées : ",
      Number(place.x).toFixed(2) +
      " / " +
      Number(place.y).toFixed(2)
    );
  }

  if (place.screenshot) {
    const image = document.createElement("img");

    let screenshotPath = String(place.screenshot)
      .replace(/^\/+/, "");

    if (!screenshotPath.startsWith("screenshots/")) {
      screenshotPath = "screenshots/" + screenshotPath;
    }

    image.src = DATA_BASE + "/" + screenshotPath;
    image.alt = "Capture du lieu " + (place.name || "");
    image.className = "panel-image";
    image.loading = "lazy";

    image.addEventListener("error", () => image.remove());

    panelContent.appendChild(image);
  }

  addPanelText(
    "Source : ",
    "Open GTA 6 Map"
  );

  placePanel.classList.add("open");
}

/* ==========================================
   6. CHARGEMENT DES DONNÉES
========================================== */

async function loadJSON(file) {
  const response = await fetch(
    DATA_BASE + "/data/" + file,
    { cache: "no-cache" }
  );

  if (!response.ok) {
    throw new Error(
      "Erreur HTTP " + response.status + " pour " + file
    );
  }

  const data = await response.json();

  if (!Array.isArray(data)) {
    throw new Error("Format JSON inattendu : " + file);
  }

  return data;
}

/* ==========================================
   7. CRÉATION DE LA CARTE
========================================== */

async function initializeMap() {
  const mapElement = document.getElementById("map");

  if (!mapElement) return;

  if (typeof L === "undefined") {
    showMapMessage(
      "La bibliothèque de carte n'a pas pu être chargée."
    );
    return;
  }

  const map = L.map("map", {
    crs: L.CRS.Simple,
    minZoom: 0,
    maxZoom: 7,
    maxBounds: [
      [-1024, 0],
      [0, 1024]
    ],
    maxBoundsViscosity: 0.8
  });

  map.setView([-512, 512], 0);

  /* Fond de carte nocturne */

  const tiles = L.tileLayer(
    DATA_BASE + "/tiles/night/{z}/{z},{y},{x}.webp",
    {
      tileSize: 256,
      minZoom: 0,
      maxNativeZoom: 5,
      maxZoom: 7,
      noWrap: true,
      attribution:
        '<a href="https://github.com/fbritoferreira/gta6" target="_blank" rel="noopener">Open GTA 6 Map</a> · CC BY 4.0'
    }
  );

  tiles.addTo(map);

  /* Groupe des marqueurs */

  const markerLayer = L.layerGroup().addTo(map);

  /* Message de chargement */

  const loadingMessage = mapElement.querySelector(".map-loading");

  if (loadingMessage) {
    loadingMessage.textContent = "Chargement des lieux de Leonida...";
  }

  try {
    /* On charge les deux sources séparément.
       Une source indisponible ne bloque pas l'autre. */

    const results = await Promise.allSettled([
      loadJSON("locations.json"),
      loadJSON("places.json")
    ]);

    const locations =
      results[0].status === "fulfilled"
        ? results[0].value
        : [];

    const namedPlaces =
      results[1].status === "fulfilled"
        ? results[1].value
        : [];

    if (locations.length === 0 && namedPlaces.length === 0) {
      throw new Error(
        "Aucune donnée de lieu n'a pu être chargée."
      );
    }

    /* Fusion des lieux */

    const allPlaces = [
      ...locations,
      ...namedPlaces
    ];

    const seenPlaces = new Set();

    allMapPlaces = allPlaces.filter(place => {
      const x = Number(place.x);
      const y = Number(place.y);

      if (!Number.isFinite(x) || !Number.isFinite(y)) {
        return false;
      }

      const key = [
        (place.name || "").toLowerCase().trim(),
        Math.round(x * 2) / 2,
        Math.round(y * 2) / 2,
        place.kind || place.type || ""
      ].join("|");

      if (seenPlaces.has(key)) {
        return false;
      }

      seenPlaces.add(key);
      return true;
    });

    /* Création des marqueurs dorés */

    allMapPlaces.forEach(place => {
      const x = Number(place.x);
      const y = Number(place.y);

      const marker = L.circleMarker(
        [-y, x],
        {
          radius: 5,
          color: "#e5bd7c",
          fillColor: "#c9a46a",
          fillOpacity: 0.95,
          weight: 1.5
        }
      );

      marker.on("click", () => {
        openPlacePanel(place);
      });

      marker.addTo(markerLayer);
    });

    /* Fin du chargement */

    if (loadingMessage) {
      loadingMessage.remove();
    }

    console.log(
      "Leonida Spots : " +
      allMapPlaces.length +
      " lieux chargés."
    );

    if (results[0].status === "rejected") {
      console.warn("locations.json indisponible.");
    }

    if (results[1].status === "rejected") {
      console.warn("places.json indisponible.");
    }

    /* Ajustement de la carte */

    requestAnimationFrame(() => {
      map.invalidateSize();
    });

  } catch (error) {
    console.error(
      "Erreur de chargement de Leonida Spots :",
      error
    );

    showMapMessage(
      "Impossible de charger les lieux pour le moment. Vérifie ta connexion puis actualise la page."
    );
  }

  /* Si les tuiles rencontrent un problème */

  let tileErrors = 0;

  tiles.on("tileerror", () => {
    tileErrors++;

    if (tileErrors >= 4) {
      console.warn(
        "Plusieurs tuiles de la carte n'ont pas pu être chargées."
      );
    }
  });
}

/* ==========================================
   8. MESSAGE D'ERREUR DE CARTE
========================================== */

function showMapMessage(message) {
  const mapElement = document.getElementById("map");

  if (!mapElement) return;

  let messageElement = mapElement.querySelector(".map-loading");

  if (!messageElement) {
    messageElement = document.createElement("p");
    messageElement.className = "map-loading";
    mapElement.appendChild(messageElement);
  }

  messageElement.textContent = message;
}

/* ==========================================
   9. DÉMARRAGE DU SITE
========================================== */

displayPlaces();
updateNavigation();
initializeMap();
