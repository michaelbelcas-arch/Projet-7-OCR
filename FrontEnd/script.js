const API_URL = "http://localhost:5678/api";
function isLoggedIn() {
  return Boolean(localStorage.getItem("token"));
}

let allWorks = []; // cache des travaux
let allCategories = []; // cache catégories

// ---------- API ----------
async function fetchWorks() {
  const res = await fetch(`${API_URL}/works`);
  if (!res.ok) throw new Error("Impossible de récupérer les works");
  return res.json();
}

async function fetchCategories() {
  const res = await fetch(`${API_URL}/categories`);
  if (!res.ok) throw new Error("Impossible de récupérer les catégories");
  return res.json();
}

// ---------- UI ----------
function setupEditMode() {
  const token = localStorage.getItem("token");

  const banner = document.querySelector(".edit-banner");
  const filters = document.querySelector(".filters");
  const editBtn = document.querySelector(".edit-btn");
  const authLink = document.getElementById("auth-link");

  if (!authLink) return;

  if (token) {
    // Afficher bandeau + bouton modifier + cacher filtres
    if (banner) banner.style.display = "flex";
    if (filters) filters.style.display = "none";
    if (editBtn) editBtn.style.display = "flex";

    // login devient logout
    authLink.textContent = "logout";
    authLink.href = "#";

    authLink.addEventListener("click", (e) => {
      e.preventDefault();
      localStorage.removeItem("token");
      window.location.reload();
    });

    // (prochaine étape) clic sur Modifier → ouvrira la modale
    if (editBtn) {
      editBtn.addEventListener("click", () => {
        function openModal() {
  const overlay = document.querySelector(".modal-overlay");
  if (!overlay) return;

  overlay.style.display = "flex";
  overlay.setAttribute("aria-hidden", "false");

  showModalGalleryView();
  renderModalGallery(allWorks);
}

function closeModal() {
  const overlay = document.querySelector(".modal-overlay");
  if (!overlay) return;

  overlay.style.display = "none";
  overlay.setAttribute("aria-hidden", "true");
}

function showModalGalleryView() {
  document.querySelector(".modal-view-gallery").style.display = "block";
  document.querySelector(".modal-view-add").style.display = "none";
}

function showModalAddView() {
  document.querySelector(".modal-view-gallery").style.display = "none";
  document.querySelector(".modal-view-add").style.display = "block";
}

function renderModalGallery(works) {
  const container = document.querySelector(".modal-gallery");
  if (!container) return;

  container.innerHTML = "";

  for (const work of works) {
    const figure = document.createElement("figure");
    figure.dataset.id = String(work.id);

    const img = document.createElement("img");
    img.src = work.imageUrl;
    img.alt = work.title;

    figure.appendChild(img);
    container.appendChild(figure);
  }
}

function setupModalEvents() {
  const overlay = document.querySelector(".modal-overlay");
  const modal = document.querySelector(".modal");
  const closeBtn = document.querySelector(".modal-close");
  const addBtn = document.querySelector(".modal-view-gallery .modal-primary-btn");
  const backBtn = document.querySelector(".modal-back");

  if (!overlay || !modal || !closeBtn || !addBtn || !backBtn) return;

  // Fermer via croix
  closeBtn.addEventListener("click", closeModal);

  // Fermer via clic en dehors
  overlay.addEventListener("click", (e) => {
    if (e.target === overlay) closeModal();
  });

  // ESC
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && overlay.style.display === "flex") closeModal();
  });

  // Aller vue ajout
  addBtn.addEventListener("click", showModalAddView);

  // Retour vue galerie
  backBtn.addEventListener("click", showModalGalleryView);
};
      });
    }
  } else {
    // Mode normal
    if (banner) banner.style.display = "none";
    if (filters) filters.style.display = "flex";
    if (editBtn) editBtn.style.display = "none";

    authLink.textContent = "login";
    authLink.href = "./login.html";
  }
}
function renderGallery(works) {
  const gallery = document.querySelector(".gallery");
  if (!gallery) return;

  gallery.innerHTML = "";

  for (const work of works) {
    const figure = document.createElement("figure");
    figure.dataset.id = String(work.id);

    const img = document.createElement("img");
    img.src = work.imageUrl;
    img.alt = work.title;

    const figcaption = document.createElement("figcaption");
    figcaption.textContent = work.title;

    figure.appendChild(img);
    figure.appendChild(figcaption);
    gallery.appendChild(figure);
  }
}

function renderFilters(categories) {
  const filtersContainer = document.querySelector(".filters");
  if (!filtersContainer) return;

  filtersContainer.innerHTML = "";

  // bouton "Tous"
  const btnAll = document.createElement("button");
  btnAll.type = "button";
  btnAll.classList.add("filter-btn", "active");
  btnAll.dataset.id = "0";
  btnAll.textContent = "Tous";
  filtersContainer.appendChild(btnAll);

  // boutons catégories
  for (const cat of categories) {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.classList.add("filter-btn");
    btn.dataset.id = String(cat.id);
    btn.textContent = cat.name;
    filtersContainer.appendChild(btn);
  }

  // un seul listener (event delegation)
  filtersContainer.addEventListener("click", (e) => {
    const btn = e.target.closest("button.filter-btn");
    if (!btn) return;

    // style active
    filtersContainer.querySelectorAll(".filter-btn").forEach((b) => b.classList.remove("active"));
    btn.classList.add("active");

    const id = Number(btn.dataset.id);

    if (id === 0) {
      renderGallery(allWorks);
      return;
    }

    const filtered = allWorks.filter((w) => w.categoryId === id);
    renderGallery(filtered);
  });
}

// ---------- INIT ----------
async function init() {
  try {
    allWorks = await fetchWorks();
    renderGallery(allWorks);

    allCategories = await fetchCategories();
    renderFilters(allCategories);
  } catch (err) {
    console.error(err);
    alert("Erreur : API inaccessible. Vérifie que le back est bien lancé sur http://localhost:5678");
  }
}
setupEditMode(
    editBtn.addEventListener("click", openModal)
);
init()
setupModalEvents();
