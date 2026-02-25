const API_URL = "http://localhost:5678/api";

const form = document.getElementById("login-form");
const errorEl = document.getElementById("login-error");

form.addEventListener("submit", async (e) => {
  e.preventDefault();
  if (errorEl) errorEl.style.display = "none";

  const email = document.getElementById("email").value.trim();
  const password = document.getElementById("password").value;

  try {
    const res = await fetch(`${API_URL}/users/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password }),
    });

    if (!res.ok) {
      if (errorEl) errorEl.style.display = "block";
      return;
    }

    const data = await res.json();
    localStorage.setItem("token", data.token);

    window.location.href = "./index.html";
  } catch (err) {
    console.error(err);
    if (errorEl) errorEl.style.display = "block";
  }
});