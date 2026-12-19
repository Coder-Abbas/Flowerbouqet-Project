const API_URL = "/api/v1/admin";
const usersTable = document.getElementById("users-table");
const statusMessage = document.getElementById("page-status");
const userForm = document.getElementById("user-form");

let users = [];
let selectedUser = null;
let userToDelete = null;
let statusTimer;
let formErrorTimer;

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

function showModal(id) {
  const modal = document.getElementById(id);
  modal.classList.remove("hidden");
  modal.classList.add("flex");
}

function hideModal(id) {
  const modal = document.getElementById(id);
  modal.classList.add("hidden");
  modal.classList.remove("flex");
}

function showStatus(message, isError = false) {
  statusMessage.textContent = message;
  statusMessage.className = isError
    ? "mb-4 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
    : "mb-4 rounded-lg border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-800";
  clearTimeout(statusTimer);
  statusTimer = setTimeout(() => statusMessage.classList.add("hidden"), 5000);
}

function showFormError(message) {
  const errorMessage = document.getElementById("form-error");
  errorMessage.textContent = message;
  errorMessage.classList.remove("hidden");
  clearTimeout(formErrorTimer);
  formErrorTimer = setTimeout(() => errorMessage.classList.add("hidden"), 5000);
}

function getId(user) {
  return user._id || user.id;
}

function formatDate(value) {
  if (!value) return "Not available";
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? "Not available" : date.toLocaleDateString();
}

function addCell(row, value) {
  const cell = document.createElement("td");
  cell.className = "px-4 py-3";
  cell.textContent = value;
  row.appendChild(cell);
  return cell;
}

function makeAction(label, icon, className, action) {
  const button = document.createElement("button");
  button.type = "button";
  button.className = `cursor-pointer rounded-lg px-2.5 py-1.5 text-xs font-semibold ${className}`;
  button.innerHTML = `<i class="fa-solid ${icon} mr-1"></i>${label}`;
  button.addEventListener("click", (event) => {
    event.stopPropagation();
    action();
  });
  return button;
}

function renderUsers() {
  const query = document.getElementById("user-search").value.trim().toLowerCase();
  const filteredUsers = users.filter((user) =>
    `${user.name} ${user.email} ${user.role}`.toLowerCase().includes(query)
  );
  usersTable.replaceChildren();

  if (!filteredUsers.length) {
    const row = document.createElement("tr");
    const cell = addCell(row, "No users found.");
    cell.colSpan = 5;
    cell.className += " py-8 text-center text-slate-500";
    usersTable.appendChild(row);
    return;
  }

  filteredUsers.forEach((user) => {
    const row = document.createElement("tr");
    row.className = "cursor-pointer transition hover:bg-[#f8f6ff]";
    row.tabIndex = 0;

    const nameCell = addCell(row, "");
    const nameWrap = document.createElement("div");
    nameWrap.className = "flex items-center gap-3";
    const avatar = document.createElement("span");
    avatar.className = "flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-violet-100 font-semibold text-violet-700";
    avatar.textContent = (user.name || "U").charAt(0).toUpperCase();
    const name = document.createElement("span");
    name.className = "font-medium";
    name.textContent = user.name || "Unnamed user";
    nameWrap.append(avatar, name);
    nameCell.appendChild(nameWrap);

    addCell(row, user.email || "No email");
    addCell(row, user.role || "user");
    addCell(row, formatDate(user.createdAt));

    const actions = document.createElement("td");
    actions.className = "px-4 py-3";
    const actionWrap = document.createElement("div");
    actionWrap.className = "flex justify-end gap-2";
    actionWrap.append(
      makeAction("View", "fa-eye", "bg-violet-100 text-violet-700 hover:bg-violet-200", () => viewUser(user)),
      makeAction("Edit", "fa-pen-to-square", "bg-indigo-100 text-indigo-700 hover:bg-indigo-200", () => editUser(user)),
      makeAction("Delete", "fa-trash", "bg-red-100 text-red-700 hover:bg-red-200", () => askDelete(user))
    );
    actions.appendChild(actionWrap);
    row.appendChild(actions);

    row.addEventListener("click", () => viewUser(user));
    row.addEventListener("keydown", (event) => {
      if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        viewUser(user);
      }
    });
    usersTable.appendChild(row);
  });
}

async function loadUsers() {
  try {
    users = await request("/users") || [];
    document.getElementById("users-count").textContent = users.length;
    renderUsers();
  } catch (error) {
    showStatus(error.message, true);
  }
}

async function viewUser(user) {
  try {
    selectedUser = await request(`/users/${encodeURIComponent(getId(user))}`);
    document.getElementById("view-name").textContent = selectedUser.name || "Unnamed user";
    document.getElementById("view-full-name").textContent = selectedUser.name || "Not available";
    document.getElementById("view-email").textContent = selectedUser.email || "Not available";
    document.getElementById("view-role").textContent = selectedUser.role || "user";
    document.getElementById("view-id").textContent = getId(selectedUser);
    document.getElementById("view-date").textContent = formatDate(selectedUser.createdAt);
    document.getElementById("view-avatar").textContent =
      (selectedUser.name || "U").charAt(0).toUpperCase();
    showModal("view-modal");
  } catch (error) {
    showStatus(error.message, true);
  }
}

function editUser(user) {
  selectedUser = user;
  userForm.reset();
  document.getElementById("form-title").textContent = "Edit User";
  document.getElementById("user-password").required = false;
  document.getElementById("password-help").textContent =
    "Leave blank to keep the current password.";
  document.getElementById("form-error").classList.add("hidden");
  clearTimeout(formErrorTimer);
  userForm.elements.name.value = user.name || "";
  userForm.elements.email.value = user.email || "";
  userForm.elements.role.value = user.role || "user";
  hideModal("view-modal");
  showModal("form-modal");
}

function addUser() {
  selectedUser = null;
  userForm.reset();
  document.getElementById("form-title").textContent = "Add New User";
  document.getElementById("user-password").required = true;
  document.getElementById("password-help").textContent = "At least 6 characters.";
  document.getElementById("form-error").classList.add("hidden");
  clearTimeout(formErrorTimer);
  showModal("form-modal");
}

async function saveUser(event) {
  event.preventDefault();
  const values = new FormData(userForm);
  const body = {
    name: values.get("name").trim(),
    email: values.get("email").trim(),
    role: values.get("role"),
  };
  const password = values.get("password");
  if (password) body.password = password;

  try {
    const editing = Boolean(selectedUser);
    const path = editing ? `/users/${encodeURIComponent(getId(selectedUser))}` : "/users";
    const savedUser = await request(path, {
      method: editing ? "PATCH" : "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });

    hideModal("form-modal");
    await loadUsers();
    showStatus(editing ? "User updated." : "User created.");
    if (savedUser) viewUser(savedUser);
  } catch (error) {
    showFormError(error.message);
  }
}

function askDelete(user) {
  userToDelete = user;
  document.getElementById("delete-message").textContent =
    `Are you sure you want to delete ${user.name}? This action cannot be undone.`;
  hideModal("view-modal");
  showModal("delete-modal");
}

async function deleteUser() {
  if (!userToDelete) return;
  try {
    await request(`/users/${encodeURIComponent(getId(userToDelete))}`, {
      method: "DELETE",
    });
    hideModal("delete-modal");
    userToDelete = null;
    selectedUser = null;
    await loadUsers();
    showStatus("User deleted.");
  } catch (error) {
    hideModal("delete-modal");
    showStatus(error.message, true);
  }
}

document.getElementById("add-user-button").addEventListener("click", addUser);
document.getElementById("user-search").addEventListener("input", renderUsers);
document.getElementById("view-edit-button").addEventListener("click", () => {
  if (selectedUser) editUser(selectedUser);
});
document.getElementById("view-delete-button").addEventListener("click", () => {
  if (selectedUser) askDelete(selectedUser);
});
document.getElementById("confirm-delete").addEventListener("click", deleteUser);
document.getElementById("logout-button").addEventListener("click", async () => {
  try {
    await request("/Logout", { method: "DELETE" });
    window.location.replace("/Admin/login.html");
  } catch (error) {
    showStatus(error.message, true);
  }
});
userForm.addEventListener("submit", saveUser);

document.querySelectorAll("[data-close-view]").forEach((button) => {
  button.addEventListener("click", () => hideModal("view-modal"));
});
document.querySelectorAll("[data-close-form]").forEach((button) => {
  button.addEventListener("click", () => hideModal("form-modal"));
});
document.querySelectorAll("[data-close-delete]").forEach((button) => {
  button.addEventListener("click", () => hideModal("delete-modal"));
});
["view-modal", "form-modal", "delete-modal"].forEach((id) => {
  document.getElementById(id).addEventListener("click", (event) => {
    if (event.target.id === id) hideModal(id);
  });
});
document.addEventListener("keydown", (event) => {
  if (event.key === "Escape") {
    hideModal("view-modal");
    hideModal("form-modal");
    hideModal("delete-modal");
  }
});

loadUsers();
