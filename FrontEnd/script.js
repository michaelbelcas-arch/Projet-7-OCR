// ===============================
// Portfolio Sophie Bluel - Front
// ===============================

const API_URL = "http://localhost:5678/api";

let allWorks = [];
let allCategories = [];

// ---------- API ----------
async function fetchWorks() {
  const res = await fetch(`${API_URL}/works`);
  if (!res.ok) throw new Error("GET /works a échoué");
  return res.json();
}

async function fetchCategories() {
  const res = await fetch(`${API_URL}/categories`);
  if (!res.ok) throw new Error("GET /categories a échoué");
  return res.json();
}

async function deleteWork(id) {
  const token = localStorage.getItem("token");
  if (!token) return;

  const confirmDelete = confirm("Voulez-vous vraiment supprimer ce projet ?");
  if (!confirmDelete) return;

  const res = await fetch(`${API_URL}/works/${id}`, {
    method: "DELETE",
    headers: { Authorization: `Bearer ${token}` },
  });

  if (!res.ok) {
    alert("Suppression impossible (token invalide ou erreur API).");
    return;
  }

  // Cache
  allWorks = allWorks.filter((w) => w.id !== id);

  // DOM (galerie + modale)
  document.querySelectorAll(`[data-id="${id}"]`).forEach((el) => el.remove());
}

async function createWork({ file, title, categoryId, token }) {
  const formData = new FormData();
  formData.append("image", file);
  formData.append("title", title);
  formData.append("category", categoryId); // clé attendue par l'API OC

  const res = await fetch(`${API_URL}/works`, {
    method: "POST",
    headers: { Authorization: `Bearer ${token}` },
    body: formData,
  });

  if (!res.ok) throw new Error("POST /works a échoué");
  return res.json();
}

// ---------- UI Galerie ----------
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

    figure.append(img, figcaption);
    gallery.appendChild(figure);
  }
}

// ---------- UI Filtres ----------
function renderFilters(categories) {
  const filtersContainer = document.querySelector(".filters");
  if (!filtersContainer) return;

  filtersContainer.innerHTML = "";

  const btnAll = document.createElement("button");
  btnAll.type = "button";
  btnAll.className = "filter-btn active";
  btnAll.dataset.id = "0";
  btnAll.textContent = "Tous";
  filtersContainer.appendChild(btnAll);

  for (const cat of categories) {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "filter-btn";
    btn.dataset.id = String(cat.id);
    btn.textContent = cat.name;
    filtersContainer.appendChild(btn);
  }

  filtersContainer.addEventListener("click", (e) => {
    const btn = e.target.closest(".filter-btn");
    if (!btn) return;

    filtersContainer.querySelectorAll(".filter-btn").forEach((b) => b.classList.remove("active"));
    btn.classList.add("active");

    const id = Number(btn.dataset.id);
    if (id === 0) return renderGallery(allWorks);

    renderGallery(allWorks.filter((w) => w.categoryId === id));
  });
}

// ---------- Edit mode ----------
function setupEditMode() {
  const token = localStorage.getItem("token");

  const banner = document.querySelector(".edit-banner");
  const filters = document.querySelector(".filters");
  const editBtn = document.querySelector(".edit-btn");
  const authLink = document.getElementById("auth-link");

  if (token) {
    document.body.classList.add("edit-mode");

    if (banner) banner.style.display = "flex";
    if (filters) filters.style.display = "none";
    if (editBtn) editBtn.style.display = "inline-flex";

    if (authLink) {
      authLink.textContent = "logout";
      authLink.href = "#";
      authLink.onclick = (e) => {
        e.preventDefault();
        localStorage.removeItem("token");
        window.location.reload();
      };
    }

    if (editBtn) editBtn.onclick = openModal;
  } else {
    document.body.classList.remove("edit-mode");

    if (banner) banner.style.display = "none";
    if (filters) filters.style.display = "flex";
    if (editBtn) editBtn.style.display = "none";

    if (authLink) {
      authLink.textContent = "login";
      authLink.href = "./login.html";
      authLink.onclick = null;
    }
  }
}

// ---------- Modale (vues) ----------
function showModalGalleryView() {
  const v1 = document.querySelector(".modal-view-gallery");
  const v2 = document.querySelector(".modal-view-add");
  if (v1) v1.style.display = "block";
  if (v2) v2.style.display = "none";
}

function showModalAddView() {
  const v1 = document.querySelector(".modal-view-gallery");
  const v2 = document.querySelector(".modal-view-add");
  if (v1) v1.style.display = "none";
  if (v2) v2.style.display = "block";
}

// ---------- Modale (galerie) ----------
function renderModalGallery(works) {
  const container = document.querySelector(".modal-gallery");
  if (!container) return;

  container.innerHTML = "";

  const token = localStorage.getItem("token");

  for (const work of works) {
    const figure = document.createElement("figure");
    figure.dataset.id = String(work.id);

    const img = document.createElement("img");
    img.src = work.imageUrl;
    img.alt = work.title;

    figure.appendChild(img);

    if (token) {
      const trashBtn = document.createElement("button");
      trashBtn.type = "button";
      trashBtn.className = "modal-trash";
      trashBtn.setAttribute("aria-label", `Supprimer ${work.title}`);
      trashBtn.dataset.id = String(work.id);

      trashBtn.addEventListener("click", async (e) => {
        e.stopPropagation();
        await deleteWork(work.id);
      });

      figure.appendChild(trashBtn);
    }

    container.appendChild(figure);
  }
}

// ---------- Ajout projet (select catégories) ----------
function fillCategorySelect(categories) {
  const select = document.getElementById("category-select");
  if (!select) return;

  select.innerHTML = `<option value="">--</option>`;
  for (const cat of categories) {
    const opt = document.createElement("option");
    opt.value = String(cat.id);
    opt.textContent = cat.name;
    select.appendChild(opt);
  }
}

// ---------- Ajout projet (events + preview + submit) ----------
function setupAddFormEvents() {
  const form = document.getElementById("add-work-form");
  const fileInput = document.getElementById("image-input");
  const titleInput = document.getElementById("title-input");
  const categorySelect = document.getElementById("category-select");
  const validateBtn = document.getElementById("validate-btn");
  const errorEl = document.getElementById("add-error");

  const previewWrap = document.querySelector(".upload-preview");
  const previewImg = document.getElementById("preview-img");
  const placeholder = document.querySelector(".upload-placeholder");

  if (!form || !fileInput || !titleInput || !categorySelect || !validateBtn) return;

  function updateValidateState() {
    const ok =
      fileInput.files.length > 0 &&
      titleInput.value.trim() !== "" &&
      categorySelect.value !== "";
    validateBtn.disabled = !ok;
  }

  fileInput.addEventListener("change", () => {
    if (fileInput.files.length === 0) {
      if (previewWrap) previewWrap.style.display = "none";
      if (placeholder) placeholder.style.display = "flex";
      updateValidateState();
      return;
    }

    const file = fileInput.files[0];
    const url = URL.createObjectURL(file);

    if (previewImg) previewImg.src = url;
    if (previewWrap) previewWrap.style.display = "flex";
    if (placeholder) placeholder.style.display = "none";

    updateValidateState();
  });

  titleInput.addEventListener("input", updateValidateState);
  categorySelect.addEventListener("change", updateValidateState);

  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    if (errorEl) errorEl.style.display = "none";

    const token = localStorage.getItem("token");
    if (!token) return;

    const file = fileInput.files[0];
    const title = titleInput.value.trim();
    const categoryId = categorySelect.value;

    if (!file || !title || !categoryId) {
      if (errorEl) errorEl.style.display = "block";
      return;
    }

    try {
      const newWork = await createWork({ file, title, categoryId, token });

      allWorks.push(newWork);

      renderGallery(allWorks);
      renderModalGallery(allWorks);

      // reset formulaire + retour vue galerie
      form.reset();
      validateBtn.disabled = true;
      if (previewWrap) previewWrap.style.display = "none";
      if (placeholder) placeholder.style.display = "flex";

      showModalGalleryView();
    } catch (err) {
      console.error(err);
      alert("Erreur lors de l'ajout du projet.");
    }
  });
}

// ---------- Modale open/close ----------
function openModal() {
  const overlay = document.querySelector(".modal-overlay");
  if (!overlay) return;

  overlay.style.display = "flex";
  overlay.setAttribute("aria-hidden", "false");

  fillCategorySelect(allCategories);
  showModalGalleryView();
  renderModalGallery(allWorks);
}

function resetAddFormUI() {
  const form = document.getElementById("add-work-form");
  const validateBtn = document.getElementById("validate-btn");
  const previewWrap = document.querySelector(".upload-preview");
  const placeholder = document.querySelector(".upload-placeholder");
  const errorEl = document.getElementById("add-error");

  if (form) form.reset();
  if (validateBtn) validateBtn.disabled = true;
  if (errorEl) errorEl.style.display = "none";
  if (previewWrap) previewWrap.style.display = "none";
  if (placeholder) placeholder.style.display = "flex";
}

function closeModal() {
  const overlay = document.querySelector(".modal-overlay");
  if (!overlay) return;

  overlay.style.display = "none";
  overlay.setAttribute("aria-hidden", "true");

  // reset vue + formulaire pour être clean à la prochaine ouverture
  showModalGalleryView();
  resetAddFormUI();
}

// ---------- Modale events ----------
function setupModalEvents() {
  const overlay = document.querySelector(".modal-overlay");
  const closeBtn = document.querySelector(".modal-close");
  const addBtn = document.querySelector(".modal-view-gallery .modal-primary-btn");
  const backBtn = document.querySelector(".modal-back");

  if (closeBtn) closeBtn.addEventListener("click", closeModal);

  if (overlay) {
    overlay.addEventListener("click", (e) => {
      if (e.target === overlay) closeModal();
    });
  }

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") closeModal();
  });

  if (addBtn) addBtn.addEventListener("click", () => {
    resetAddFormUI();
    showModalAddView();
  });

  if (backBtn) backBtn.addEventListener("click", () => {
    resetAddFormUI();
    showModalGalleryView();
  });
}

// ---------- INIT ----------
async function init() {
  try {
    allWorks = await fetchWorks();
    renderGallery(allWorks);

    allCategories = await fetchCategories();
    renderFilters(allCategories);

    fillCategorySelect(allCategories);
    setupAddFormEvents();

    setupEditMode();
    setupModalEvents();
  } catch (err) {
    console.error(err);
    alert("Erreur : API inaccessible ou erreur JS. Vérifie la console.");
  }
}

init();