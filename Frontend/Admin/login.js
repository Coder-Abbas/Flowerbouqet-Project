const API_URL = "/api/v1/admin";
const loginForm = document.getElementById("admin-login-form");
const loginButton = document.getElementById("login-button");
const errorMessage = document.getElementById("login-error");
let errorTimer;

function showError(message) {
  errorMessage.textContent = message;
  errorMessage.classList.remove("hidden");
  clearTimeout(errorTimer);
  errorTimer = setTimeout(() => errorMessage.classList.add("hidden"), 5000);
}

async function checkLogin() {
  try {
    const response = await fetch(`${API_URL}/getMe`, {
      credentials: "include",
    });

    if (response.ok) {
      const result = await response.json();
      if (result.success && result.data.role === "admin") {
        window.location.replace("/Admin/index.html");
      }
    }
  } catch (error) {
    console.error("Could not check admin login:", error);
  }
}

loginForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  errorMessage.classList.add("hidden");
  clearTimeout(errorTimer);
  loginButton.disabled = true;
  loginButton.textContent = "Logging in...";

  try {
    const response = await fetch(`${API_URL}/Login`, {
      method: "POST",
      credentials: "include",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        email: document.getElementById("email").value.trim(),
        password: document.getElementById("password").value,
      }),
    });
    const result = await response.json();

    if (!response.ok || !result.success) {
      throw new Error(result.message || "Could not log in.");
    }

    const sessionResponse = await fetch(`${API_URL}/getMe`, {
      credentials: "include",
    });
    const session = await sessionResponse.json();

    if (
      !sessionResponse.ok ||
      !session.success ||
      !session.data ||
      session.data.role !== "admin"
    ) {
      throw new Error(session.message || "Admin session was not saved. Please try again.");
    }

    window.location.replace("/Admin/index.html");
  } catch (error) {
    showError(error.message || "Could not connect to the server.");
    loginButton.disabled = false;
    loginButton.textContent = "Log in";
  }
});

checkLogin();
