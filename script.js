
/* ==========================================
   LEONIDA SPOTS
   Version 3 - Carte et fiches latérales
========================================== */


/* 1. LIEUX DE DÉMONSTRATION DU RÉPERTOIRE */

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


/* 2. ÉLÉMENTS DE LA PAGE */

const placesContainer = document.getElementById("places");
const searchInput = document.getElementById("search");
const countLabel = document.getElementById("count");

const filterButtons = document.querySelectorAll(".filter");
const navLinks = document.querySelectorAll(".nav-link");

const placePanel = document.getElementById("place-panel");
const panelContent = document.getElementById("panel-content");
const closePanel = document.getElementById("close-panel");

let selectedCategory = "all";


/* 3. RECHERCHE ET RÉPERTOIRE */

function displayPlaces() {
  if (!placesContainer || !searchInput || !countLabel) {
    return;
  }

  const search = searchInput.value.toLowerCase().trim();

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

    const matchesSearch = searchableText.includes(search);

    return matchesCategory && matchesSearch;
  });

  placesContainer.innerHTML = "";

  countLabel.textContent =
    filteredPlaces.length +
    (filteredPlaces.length > 1 ? " lieux" : " lieu");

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
    selectedCategory = button.dataset.category;

    filterButtons.forEach(item => {
      item.classList.remove("active");
    });

    button.classList.add("active");

    displayPlaces();
  });
});


/* 4. NAVIGATION */

const sections = document.querySelectorAll(
  "#accueil, #carte, #lieux, #favoris"
);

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


/* 5. FERMETURE DU PANNEAU LATÉRAL */

if (closePanel && placePanel) {
  closePanel.addEventListener("click", () => {
    placePanel.classList.remove("open");
  });
}


/* 6. AFFICHAGE D'UNE FICHE */

function openPlacePanel(place) {
  if (!placePanel || !panelContent) {
    return;
  }

  panelContent.innerHTML = "";

  // Nom du lieu

  const title = document.createElement("h2");
  title.className = "panel-title";
  title.textContent = place.name || "Lieu sans nom";

  // Catégorie

  const category = document.createElement("p");
  category.className = "panel-category";
  category.textContent =
    place.type || place.kind || "Lieu référencé";

  // Quartier

  const district = document.createElement("p");
  district.className = "panel-description";
  district.textContent =
    "Quartier : " +
    (place.area || place.district || "Non renseigné");

  // Description

  const description = document.createElement("p");
  description.className = "panel-description";
  description.textContent =
    place.description ||
    "Aucune description vérifiée disponible pour le moment.";

  // Accessibilité

  const accessibility = document.createElement("p");
  accessibility.className = "panel-description";
  accessibility.textContent =
    "Accessibilité : à vérifier";

  // Coordonnées du lieu

  const coordinates = document.createElement("p");
  coordinates.className = "panel-description";

  coordinates.textContent =
    "Coordonnées : " +
    Number(place.x).toFixed(2) +
    " / " +
    Number(place.y).toFixed(2);

  panelContent.append(
    title,
    category,
    district,
    description,
    accessibility,
    coordinates
  );

  // Capture d'écran si disponible

  if (
    typeof place.screenshot === "string" &&
    place.screenshot.length > 0
  ) {
    const image = document.createElement("img");

    const BASE = "https://fbritoferreira.github.io/gta6";

    const screenshotPath = place.screenshot.startsWith("/")
      ? place.screenshot.slice(1)
      : place.screenshot;

    image.src = `${BASE}/${screenshotPath}`;
    image.alt = "Capture du lieu " + (place.name || "");
    image.className = "panel-image";
    image.loading = "lazy";

    image.addEventListener("error", () => {
      image.remove();
    });

    panelContent.appendChild(image);
  }

  // Source des données

  const source = document.createElement("p");
  source.className = "panel-description";
  source.textContent = "Source : Open GTA 6 Map";

  panelContent.appendChild(source);

  // Ouverture du panneau

  placePanel.classList.add("open");
}


/* 7. INITIALISATION DE LA CARTE GTA VI */

async function initializeMap() {
  const mapElement = document.getElementById("map");

  if (!mapElement) {
    return;
  }

  if (typeof L === "undefined") {
    mapElement.textContent =
      "Impossible de charger la bibliothèque cartographique.";
    return;
  }

  const BASE = "https://fbritoferreira.github.io/gta6";

  // Création de la carte

  const map = L.map("map", {
    crs: L.CRS.Simple,
    minZoom: 0,
    maxZoom: 7,
    maxBounds: [[-1024, 0], [0, 1024]]
  });

  // Fond de carte nocturne

  L.tileLayer(
    `${BASE}/tiles/night/{z}/{z},{y},{x}.webp`,
    {
      tileSize: 256,
      maxNativeZoom: 5,
      noWrap: true,
      attribution:
        '<a href="https://github.com/fbritoferreira/gta6" target="_blank" rel="noopener">Open GTA 6 Map</a> · CC BY 4.0'
    }
  ).addTo(map);

  map.setView([-512, 512], 0);

  // Groupe des marqueurs

  const markerLayer = L.layerGroup().addTo(map);

  try {

    // Récupération des données

    const [locationsResponse, placesResponse] =
      await Promise.all([
        fetch(`${BASE}/data/locations.json`),
        fetch(`${BASE}/data/places.json`)
      ]);

    if (!locationsResponse.ok || !placesResponse.ok) {
      throw new Error("Impossible de récupérer les données.");
    }

    const locations = await locationsResponse.json();
    const namedPlaces = await placesResponse.json();

    if (!Array.isArray(locations) || !Array.isArray(namedPlaces)) {
      throw new Error("Format des données inattendu.");
    }

    // Réunion des deux fichiers

    const allPlaces = [
      ...locations,
      ...namedPlaces
    ];

    // Éviter les doublons simples

    const uniquePlaces = [];
    const seenPlaces = new Set();

    allPlaces.forEach(place => {
      const x = Number(place.x);
      const y = Number(place.y);

      if (!Number.isFinite(x) || !Number.isFinite(y)) {
        return;
      }

      const normalizedName = (place.name || "")
        .toLowerCase()
        .trim();

      const category = place.kind || place.type || "";

      const duplicateKey =
        normalizedName +
        "|" +
        Math.round(x * 2) / 2 +
        "|" +
        Math.round(y * 2) / 2 +
        "|" +
        category;

      if (seenPlaces.has(duplicateKey)) {
        return;
      }

      seenPlaces.add(duplicateKey);
      uniquePlaces.push(place);
    });


    /* 8. CRÉATION DES MARQUEURS DORÉS */

    let markerCount = 0;

    uniquePlaces.forEach(place => {

      const x = Number(place.x);
      const y = Number(place.y);

      const marker = L.circleMarker(
        [-y, x],
        {
          radius: 5,
          color: "#e5bd7c",
          fillColor: "#c9a46a",
          fillOpacity: 0.9,
          weight: 1
        }
      );

      // Clic sur le marqueur :
      // ouverture de la fiche à droite

      marker.on("click", () => {
        openPlacePanel(place);
      });

      marker.addTo(markerLayer);

      markerCount++;
    });


    // Fin du chargement

    document.querySelector(".map-loading")?.remove();

    console.log(
      "Leonida Spots : " +
      markerCount +
      " emplacements chargés."
    );

    // Ajustement de la carte

    setTimeout(() => {
      map.invalidateSize();
    }, 300);

  } catch (error) {

    console.error(
      "Erreur de chargement de la carte :",
      error
    );

    mapElement.innerHTML =
      "<p class='map-loading'>La carte n'a pas pu charger les données. Réessaie plus tard.</p>";
  }
}


/* 9. LANCEMENT DU SITE */

displayPlaces();
updateNavigation();
initializeMap();
