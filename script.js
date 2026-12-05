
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

const placesContainer = document.getElementById("places");
const searchInput = document.getElementById("search");
const countLabel = document.getElementById("count");
const filterButtons = document.querySelectorAll(".filter");
const navLinks = document.querySelectorAll(".nav-link");

let selectedCategory = "all";

// RECHERCHE ET RÉPERTOIRE

function displayPlaces() {
  const search = searchInput.value.toLowerCase().trim();

  const filteredPlaces = demoPlaces.filter(place => {
    const matchesCategory =
      selectedCategory === "all" ||
      place.category === selectedCategory;

    const matchesSearch =
      place.name.toLowerCase().includes(search) ||
      place.district.toLowerCase().includes(search) ||
      place.description.toLowerCase().includes(search);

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

searchInput.addEventListener("input", displayPlaces);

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

// NAVIGATION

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

// VRAIE CARTE GTA VI

async function initializeMap() {
  const mapElement = document.getElementById("map");

  if (typeof L === "undefined") {
    mapElement.textContent =
      "Impossible de charger la bibliothèque cartographique.";
    return;
  }

  const BASE = "https://fbritoferreira.github.io/gta6";

  const map = L.map("map", {
    crs: L.CRS.Simple,
    minZoom: 0,
    maxZoom: 7,
    maxBounds: [[-1024, 0], [0, 1024]]
  });
  
  const placePanel = document.getElementById("place-panel");
  const panelContent = document.getElementById("panel-content");
  const closePanel = document.getElementById("close-panel");

  closePanel.addEventListener("click", () => {
    placePanel.classList.remove("open");
  });


  L.tileLayer(
    `${BASE}/tiles/night/{z}/{z},{y},{x}.webp`,
    {
      tileSize: 256,
      maxNativeZoom: 5,
      noWrap: true,
      attribution:
        '<a href="https://github.com/fbritoferreira/gta6">Open GTA 6 Map</a> · CC BY 4.0'
    }
  ).addTo(map);

  map.setView([-512, 512], 0);

  const markerLayer = L.layerGroup().addTo(map);

  try {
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

    const allPlaces = [
      ...locations,
      ...namedPlaces
    ];

    let markerCount = 0;

    allPlaces.forEach(place => {
      const x = Number(place.x);
      const y = Number(place.y);

      if (!Number.isFinite(x) || !Number.isFinite(y)) {
        return;
      }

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

      const popup = document.createElement("div");

      const title = document.createElement("strong");
      title.textContent = place.name || "Lieu sans nom";

      const category = document.createElement("p");
      category.textContent =
        place.type || place.kind || "Lieu";

      const area = document.createElement("p");
      area.textContent =
        place.area || place.district || "";

      popup.append(title, category, area);

      marker.bindPopup(popup);
      marker.addTo(markerLayer);

      markerCount++;
    });

      marker.on("click", () => {
        panelContent.innerHTML = "";

        const title = document.createElement("h2");
        title.className = "panel-title";
        title.textContent = place.name || "Lieu sans nom";

        const category = document.createElement("p");
        category.className = "panel-category";
        category.textContent =
          place.type || place.kind || "Catégorie non renseignée";

        const district = document.createElement("p");
        district.textContent =
          "Quartier : " +
          (place.area || place.district || "Non renseigné");

        const description = document.createElement("p");
        description.className = "panel-description";
        description.textContent =
          place.description || "Aucune description disponible pour le moment.";

        const accessibility = document.createElement("p");
        accessibility.textContent =
          "Accessibilité : à vérifier";

        panelContent.append(
          title,
          category,
          district,
          description,
          accessibility
        );

        placePanel.classList.add("open");
      });

      marker.addTo(markerLayer);

      markerCount++;
```

**Important :** ne supprime pas les autres parties de `script.js`. Nous remplaçons uniquement le petit bloc indiqué.

Clique ensuite sur **Commit changes**.

Quand c'est fait, réponds-moi **« fiches reliées »**. Nous testerons ensemble l'ouverture et la fermeture du panneau.
    document.querySelector(".map-loading")?.remove();

    console.log(
      "Carte chargée : " + markerCount + " emplacements."
    );

    setTimeout(() => map.invalidateSize(), 300);

  } catch (error) {
    console.error("Erreur de chargement de la carte :", error);

    mapElement.innerHTML =
      "<p class='map-loading'>La carte n'a pas pu charger les données. Réessaie plus tard.</p>";
  }
}

// LANCEMENT

displayPlaces();
updateNavigation();
initializeMap();
