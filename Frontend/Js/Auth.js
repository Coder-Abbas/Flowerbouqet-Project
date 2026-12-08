const $ = (id) => document.getElementById(id);

// The login cookie is HttpOnly: the browser sends it, JavaScript never sees the token
async function api(path, method = "GET", body) {
  const res = await fetch(`/api${path}`, {
    method,
    headers: body && { "Content-Type": "application/json" },
    body: body && JSON.stringify(body),
  });
  const result = await res.json();
  if (!result.success)
    throw Object.assign(new Error(result.message), { status: res.status });
  return result.data;
}

function showMessage(text, isError = false) {
  $("message").textContent = text; // textContent prevents XSS
  $("message").className =
    `mb-5 p-3 rounded border ${isError ? "border-red-300 text-red-700" : "border-green-300 text-green-800"}`;
}

async function showUser(user) {
  $("loginForm").classList.toggle("hidden", Boolean(user));
  $("logout").classList.toggle("hidden", !user);
  $("title").textContent = user ? "My account" : "Login";
  const items = user ? (await api("/cart")).items : [];
  $("cartCount").textContent = items.reduce((sum, i) => sum + i.quantity, 0);
  $("cartTotal").textContent =
    `Rs ${items.reduce((sum, i) => sum + i.subtotal, 0).toLocaleString()}`;
  if (user) showMessage(`You are logged in as ${user.name} (${user.email}).`);
}

$("loginForm").addEventListener("submit", async (event) => {
  event.preventDefault();
  $("submit").disabled = true;
  $("message").classList.add("hidden");
  try {
    const user = await api("/auth/login", "POST", {
      email: $("email").value.trim(),
      password: $("password").value,
      remember: $("remember").checked,
    });
    $("loginForm").reset();
    await showUser(user);
  } catch (error) {
    showMessage(error.message, true);
  } finally {
    $("submit").disabled = false;
  }
});

$("logout").addEventListener("click", async () => {
  try {
    await api("/auth/logout", "POST");
    $("message").classList.add("hidden");
    await showUser(null);
  } catch (error) {
    showMessage(error.message, true);
  }
});

$("toggle").addEventListener("click", () => {
  const hidden = $("password").type === "password";
  $("password").type = hidden ? "text" : "password";
  $("toggle").setAttribute(
    "aria-label",
    hidden ? "Hide password" : "Show password",
  );
});

$("lost").addEventListener("click", () =>
  showMessage("Password reset is not available yet."),
);

$("menuButton").addEventListener("click", () => {
  const closed = $("menu").classList.toggle("hidden");
  $("menu").classList.toggle("flex", !closed);
  $("menuButton").setAttribute("aria-expanded", String(!closed));
});

// On page load: is the user already logged in?
api("/auth/me")
  .then(showUser)
  .catch((error) => {
    showUser(null);
    if (error.status !== 401) showMessage(error.message, true);
  });
