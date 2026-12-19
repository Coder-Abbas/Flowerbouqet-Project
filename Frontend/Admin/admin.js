const API_URL = "/api/v1/admin";
const statusMessage = document.getElementById("page-status");
let statusTimer;

function showStatus(message, isError = true) {
  statusMessage.textContent = message;
  statusMessage.className = isError
    ? "mt-5 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
    : "mt-5 rounded-lg border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-800";
  clearTimeout(statusTimer);
  statusTimer = setTimeout(() => statusMessage.classList.add("hidden"), 5000);
}

async function request(path, options = {}) {
  const response = await fetch(`${API_URL}${path}`, {
    credentials: "include",
    ...options,
  });

  if (response.status === 401 || response.status === 403) {
    window.location.replace("/Admin/login.html");
    throw new Error("Please sign in with an admin account.");
  }

  if (response.status === 204) return null;

  const contentType = response.headers.get("content-type");
  if (!contentType || !contentType.includes("application/json")) {
    const text = await response.text();
    throw new Error(
      `Server returned non-JSON response (${response.status} ${response.statusText}). ${text.slice(0, 200)}`
    );
  }

  const result = await response.json();
  if (!response.ok || (result && result.success === false)) {
    throw new Error((result && result.message) || "The request failed.");
  }
  return result ? result.data : null;
}

async function loadDashboard() {
  try {
    const admin = await request("/getMe");
    if (!admin || admin.role !== "admin") {
      window.location.replace("/Admin/login.html");
      return;
    }

    document.getElementById("admin-name").textContent = admin.name || admin.email;
    const [users, products] = await Promise.all([
      request("/users"),
      request("/products"),
    ]);
    document.getElementById("users-count").textContent = users.length;
    document.getElementById("products-count").textContent = products.length;
  } catch (error) {
    showStatus(error.message);
  }
}

document.getElementById("logout-button").addEventListener("click", async () => {
  try {
    await request("/Logout", { method: "DELETE" });
    window.location.replace("/Admin/login.html");
  } catch (error) {
    showStatus(error.message);
  }
});

loadDashboard();
