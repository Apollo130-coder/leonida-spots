
:root {
  --bg: #101114;
  --panel: #191b20;
  --panel-hover: #24262d;
  --text: #f3f3f4;
  --muted: #92949e;
  --accent: #c9a46a;
  --border: #2b2d34;
}

* {
  box-sizing: border-box;
  scroll-behavior: smooth;
}

html {
  scroll-padding-top: 100px;
}

body {
  margin: 0;
  background: var(--bg);
  color: var(--text);
  font-family: Arial, sans-serif;
}

/* NAVIGATION */

.topbar {
  position: sticky;
  top: 0;
  z-index: 1000;
  min-height: 76px;
  padding: 0 7%;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 20px;
  background: rgba(16, 17, 20, 0.96);
  border-bottom: 1px solid var(--border);
  backdrop-filter: blur(12px);
}

.brand {
  display: flex;
  align-items: center;
  gap: 12px;
  color: var(--text);
  text-decoration: none;
  font-size: 14px;
  letter-spacing: 2px;
  white-space: nowrap;
}

.brand strong {
  color: var(--accent);
}

.brand-mark {
  display: grid;
  place-items: center;
  width: 38px;
  height: 38px;
  border: 1px solid var(--accent);
  color: var(--accent);
  font-weight: bold;
}

.navigation {
  display: flex;
  align-items: center;
  gap: 28px;
}

.nav-link {
  padding: 29px 0;
  color: var(--muted);
  text-decoration: none;
  font-size: 13px;
  transition: color 0.2s;
}

.nav-link:hover,
.nav-link.active {
  color: var(--accent);
}

/* CONTENU */

main {
  max-width: 1150px;
  margin: auto;
  padding: 0 25px;
}

.hero {
  padding: 105px 0 75px;
  text-align: center;
  scroll-margin-top: 95px;
}

.eyebrow {
  color: var(--accent);
  font-size: 10px;
  letter-spacing: 2px;
}

.hero h1 {
  margin: 18px 0;
  font-size: clamp(38px, 6vw, 66px);
  letter-spacing: -2px;
}

.hero h1 span,
.special-section h2 span {
  color: var(--accent);
}

.intro {
  max-width: 570px;
  margin: auto;
  color: var(--muted);
  line-height: 1.7;
}

.search-wrap {
  max-width: 580px;
  margin: 35px auto 0;
  padding: 0 18px;
  display: flex;
  align-items: center;
  gap: 12px;
  background: var(--panel);
  border: 1px solid var(--border);
  border-radius: 8px;
}

.search-wrap span {
  color: var(--accent);
  font-size: 25px;
}

.search-wrap input {
  width: 100%;
  padding: 18px 0;
  border: 0;
  outline: 0;
  background: transparent;
  color: var(--text);
  font-size: 14px;
}

/* ACCÈS RAPIDE */

.quick-access {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 18px;
  padding: 15px 0 85px;
}

.access-card {
  display: block;
  padding: 30px;
  background: var(--panel);
  border: 1px solid var(--border);
  border-radius: 9px;
  color: var(--text);
  text-decoration: none;
  transition: 0.2s;
}

.access-card:hover {
  background: var(--panel-hover);
  border-color: var(--accent);
  transform: translateY(-3px);
}

.access-icon {
  color: var(--accent);
  font-size: 30px;
}

.access-card h2 {
  font-size: 20px;
}

.access-card p {
  color: var(--muted);
  font-size: 13px;
  line-height: 1.6;
}

.access-link {
  display: inline-block;
  margin-top: 12px;
  color: var(--accent);
  font-size: 10px;
  letter-spacing: 1px;
}

/* RÉPERTOIRE */

.catalog,
.special-section {
  padding: 45px 0 75px;
  scroll-margin-top: 95px;
}

.section-heading {
  display: flex;
  align-items: end;
  justify-content: space-between;
}

.section-heading h2,
.special-section h2 {
  font-size: 29px;
}

#count {
  color: var(--muted);
  font-size: 13px;
}

.filters {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
  margin: 25px 0 35px;
}

.filter {
  padding: 10px 17px;
  border: 1px solid var(--border);
  border-radius: 5px;
  background: transparent;
  color: var(--muted);
  cursor: pointer;
}

.filter:hover,
.filter.active {
  background: var(--accent);
  border-color: var(--accent);
  color: #171717;
}

.places {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(230px, 1fr));
  gap: 18px;
}

.place-card {
  padding: 22px;
  background: var(--panel);
  border: 1px solid var(--border);
  border-radius: 8px;
}

.place-card h3 {
  margin-top: 0;
}

.place-card p {
  color: var(--muted);
  font-size: 13px;
  line-height: 1.6;
}

.notice {
  margin-top: 40px;
  color: var(--muted);
  font-size: 12px;
  text-align: center;
}

/* CARTE ET FAVORIS */

.special-section {
  border-top: 1px solid var(--border);
}

.special-section > p:not(.eyebrow) {
  color: var(--muted);
  line-height: 1.7;
}

.map-placeholder {
  min-height: 220px;
  margin-top: 25px;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 12px;
  background:
    linear-gradient(rgba(201,164,106,0.04) 1px, transparent 1px),
    linear-gradient(90deg, rgba(201,164,106,0.04) 1px, transparent 1px),
    var(--panel);
  background-size: 35px 35px;
  border: 1px solid var(--border);
  border-radius: 8px;
}

.map-placeholder span {
  color: var(--accent);
  font-size: 35px;
}

.map-placeholder p {
  color: var(--muted);
  font-size: 10px;
  letter-spacing: 2px;
}

/* PIED DE PAGE */

footer {
  padding: 30px 7%;
  border-top: 1px solid var(--border);
  color: var(--accent);
  font-size: 12px;
  letter-spacing: 2px;
}

footer span {
  display: block;
  margin-top: 10px;
  color: var(--muted);
  letter-spacing: 0;
}

/* MOBILE */

@media (max-width: 650px) {
  .topbar {
    padding: 12px 18px;
    flex-direction: column;
    gap: 5px;
  }

  .navigation {
    width: 100%;
    justify-content: space-around;
    gap: 10px;
  }

  .nav-link {
    padding: 12px 0;
    font-size: 12px;
  }

  .hero {
    padding: 65px 0;
  }

  .quick-access {
    grid-template-columns: 1fr;
    padding-bottom: 55px;
  }

  .access-card {
    padding: 23px;
  }
}
