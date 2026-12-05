
const places = [
  {
    name: "Dominion Hotel",
    category: "hotel",
    district: "Vice City",
    description: "Un hôtel à référencer pour les scènes RP : rendez-vous, séjours et rencontres."
  },
  {
    name: "Exemple de restaurant",
    category: "restaurant",
    district: "Leonida",
    description: "Un emplacement de démonstration, à remplacer par un lieu vérifié."
  },
  {
    name: "Exemple de commerce",
    category: "shop",
    district: "Leonida",
    description: "Une fiche provisoire pour tester le catalogue."
  },
  {
    name: "Exemple de service",
    category: "service",
    district: "Leonida",
    description: "Une fiche provisoire pour les lieux de services."
  }
];

const placesContainer = document.getElementById("places");
const searchInput = document.getElementById("search");
const countLabel = document.getElementById("count");
const filterButtons = document.querySelectorAll(".filter");

let selectedCategory = "all";

function displayPlaces() {
  const search = searchInput.value.toLowerCase().trim();

  const filteredPlaces = places.filter(place => {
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
    placesContainer.innerHTML =
      "<p class='notice'>Aucun lieu trouvé. Essaie une autre recherche.</p>";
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
    category.textContent =
      "Catégorie : " + place.category;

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

displayPlaces();
