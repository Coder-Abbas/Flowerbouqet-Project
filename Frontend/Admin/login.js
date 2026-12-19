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

    if (!response.ok) {
      // Not logged in yet; stay on the login page.
      return;
    }

    const contentType = response.headers.get("content-type");
    if (!contentType || !contentType.includes("application/json")) {
      const text = await response.text();
      console.error("Non-JSON response:", text.slice(0, 200));
      return;
    }

    const result = await response.json();
    if (result && result.success && result.data && result.data.role === "admin") {
      window.location.replace("/Admin/index.html");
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
    const contentType = response.headers.get("content-type");
    if (!contentType || !contentType.includes("application/json")) {
      const text = await response.text();
      throw new Error(
        `Server returned non-JSON response (${response.status} ${response.statusText}). ${text.slice(0, 200)}`
      );
    }
    const output = await response.json();
    if(!response.ok || !output.success) {

      throw new Error(output.message || "Could not log in.");
    }

    const sessionResponse = await fetch(`${API_URL}/getMe`, {
      credentials: "include",
    });
    const sessionContentType = sessionResponse.headers.get("content-type");
    if (!sessionContentType || !sessionContentType.includes("application/json")) {
      const text = await sessionResponse.text();
      throw new Error(
        `Server returned non-JSON response (${sessionResponse.status} ${sessionResponse.statusText}). ${text.slice(0, 200)}`
      );
    }
    const session = await sessionResponse.json();
  if(!sessionResponse.ok ||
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
