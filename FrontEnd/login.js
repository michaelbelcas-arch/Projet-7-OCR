const API_URL = "http://localhost:5678/api";

function setLoggedInNav() {
  const token = localStorage.getItem("token");
  const authLink = document.getElementById("auth-link");
  if (!authLink) return;

  if (token) {
    authLink.textContent = "logout";
    authLink.href = "#";
    authLink.onclick = (e) => {
      e.preventDefault();
      localStorage.removeItem("token");
      window.location.reload();
    };
  } else {
    authLink.textContent = "login";
    authLink.href = "./login.html";
    authLink.onclick = null;
  }
}

async function login(email, password) {
  const res = await fetch(`${API_URL}/users/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, password }),
  });

  if (!res.ok) return null;
  return res.json();
}

function showError(show) {
  const el = document.getElementById("login-error");
  if (!el) return;
  el.style.display = show ? "block" : "none";
}

function initLoginPage() {
  setLoggedInNav();

  const form = document.getElementById("login-form");
  const emailInput = document.getElementById("email");
  const passInput = document.getElementById("password");

  if (!form || !emailInput || !passInput) return;

  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    showError(false);

    const email = emailInput.value.trim();
    const password = passInput.value;

    try {
      const data = await login(email, password);

      if (!data?.token) {
        showError(true);
        return;
      }

      localStorage.setItem("token", data.token);
      window.location.href = "./index.html";
    } catch (err) {
      console.error(err);
      showError(true);
    }
  });
}

initLoginPage();