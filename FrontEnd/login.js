const API_URL = "http://localhost:5678/api";

document.addEventListener("DOMContentLoaded", () => {
  const form = document.getElementById("login-form");
  const errorEl = document.getElementById("login-error");

  // Si déjà connecté → retour accueil direct
  const existingToken = localStorage.getItem("token");
  if (existingToken) {
    window.location.href = "./index.html";
    return;
  }

  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    errorEl.style.display = "none";

    const email = document.getElementById("email").value.trim();
    const password = document.getElementById("password").value;

    try {
      const res = await fetch(`${API_URL}/users/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });

      if (!res.ok) {
        errorEl.style.display = "block";
        return;
      }

      const data = await res.json();

      // Swagger du projet renvoie généralement { token: "..." }
      if (!data.token) {
        console.error("Réponse login inattendue :", data);
        errorEl.style.display = "block";
        return;
      }

      localStorage.setItem("token", data.token);
      window.location.href = "./index.html";
    } catch (err) {
      console.error(err);
      alert("Erreur : API inaccessible. Vérifie que le back est lancé.");
    }
  });
});