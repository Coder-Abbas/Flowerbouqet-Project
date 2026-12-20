const API_URL = "/api/v1/admin";
const productsTable = document.getElementById("products-table");
const statusMessage = document.getElementById("page-status");
const productForm = document.getElementById("product-form");

let products = [];
let selectedProduct = null;
let productToDelete = null;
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

function getId(product) {
  return product._id || product.id;
}

function addCell(row, value) {
  const cell = document.createElement("td");
  cell.className = "px-4 py-3";
  cell.textContent = value;
  row.appendChild(cell);
  return cell;
}

function getProductImageUrl(product) {
  if (!product.image) return "";
  try {
    const imageUrl = new URL(product.image, window.location.origin);
    return imageUrl.protocol === "http:" || imageUrl.protocol === "https:"
      ? imageUrl.href
      : "";
  } catch {
    return "";
  }
}

function makeProductImage(product) {
  const wrapper = document.createElement("span");
  wrapper.className = "flex h-12 w-12 items-center justify-center overflow-hidden rounded-lg";
  const imageUrl = getProductImageUrl(product);

  if (!imageUrl) {
    wrapper.innerHTML = '<i class="fa-solid fa-seedling text-violet-300"></i>';
    return wrapper;
  }

  const image = document.createElement("img");
  image.src = imageUrl;
  image.alt = `${product.name || "Product"} image`;
  image.className = "h-full w-full object-cover";
  image.addEventListener("error", () => {
    wrapper.innerHTML = '<i class="fa-solid fa-seedling text-violet-300"></i>';
  }, { once: true });
  wrapper.appendChild(image);
  return wrapper;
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

function renderProducts() {
  const query = document.getElementById("product-search").value.trim().toLowerCase();
  const category = document.getElementById("category-filter").value;
  const filteredProducts = products.filter((product) => {
    const matchesText = `${product.name} ${product.category}`.toLowerCase().includes(query);
    return matchesText && (!category || product.category === category);
  });
  productsTable.replaceChildren();

  if (!filteredProducts.length) {
    const row = document.createElement("tr");
    const cell = addCell(row, "No products found.");
    cell.colSpan = 7;
    cell.className += " py-8 text-center text-slate-500";
    productsTable.appendChild(row);
    return;
  }

  filteredProducts.forEach((product) => {
    const row = document.createElement("tr");
    row.className = "cursor-pointer transition hover:bg-[#f8f6ff]";
    row.tabIndex = 0;
    const imageCell = document.createElement("td");
    imageCell.className = "px-4 py-2";
    imageCell.appendChild(makeProductImage(product));
    row.appendChild(imageCell);
    addCell(row, product.name || "Unnamed product");
    addCell(row, product.category || "Not set");
    addCell(row, `Rs. ${Number(product.price).toLocaleString()}`);
    addCell(row, String(product.stock ?? 0));

    const status = addCell(row, product.isActive ? "Active" : "Draft");
    status.className += product.isActive ? " text-emerald-700" : " text-slate-500";

    const actions = document.createElement("td");
    actions.className = "px-4 py-3";
    const actionWrap = document.createElement("div");
    actionWrap.className = "flex justify-end gap-2";
    actionWrap.append(
      makeAction("View", "fa-eye", "bg-violet-100 text-violet-700 hover:bg-violet-200", () => viewProduct(product)),
      makeAction("Edit", "fa-pen-to-square", "bg-indigo-100 text-indigo-700 hover:bg-indigo-200", () => editProduct(product)),
      makeAction("Delete", "fa-trash", "bg-red-100 text-red-700 hover:bg-red-200", () => askDelete(product))
    );
    actions.appendChild(actionWrap);
    row.appendChild(actions);

    row.addEventListener("click", () => viewProduct(product));
    row.addEventListener("keydown", (event) => {
      if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        viewProduct(product);
      }
    });
    productsTable.appendChild(row);
  });
}

function updateCategories() {
  const filter = document.getElementById("category-filter");
  const selected = filter.value;
  filter.replaceChildren(new Option("All Categories", ""));
  [...new Set(products.map((product) => product.category).filter(Boolean))]
    .sort()
    .forEach((category) => filter.add(new Option(category, category)));
  filter.value = selected;
}

async function loadProducts() {
  try {
    products = await request("/products") || [];
    document.getElementById("products-count").textContent = products.length;
    updateCategories();
    renderProducts();
  } catch (error) {
    showStatus(error.message, true);
  }
}

async function viewProduct(product) {
  try {
    selectedProduct = await request(`/products/${encodeURIComponent(getId(product))}`);
    const image = document.getElementById("view-image");
    const placeholder = document.getElementById("view-image-placeholder");
    const imageUrl = getProductImageUrl(selectedProduct);
    image.alt = `${selectedProduct.name || "Product"} image`;
    if (imageUrl) {
      image.src = imageUrl;
      image.classList.remove("hidden");
      placeholder.classList.add("hidden");
      image.onerror = () => {
        image.classList.add("hidden");
        placeholder.classList.remove("hidden");
      };
    } else {
      image.classList.add("hidden");
      placeholder.classList.remove("hidden");
    }
    document.getElementById("view-name").textContent = selectedProduct.name || "Unnamed product";
    document.getElementById("view-category").textContent = selectedProduct.category || "No category";
    document.getElementById("view-description").textContent = selectedProduct.description || "No description";
    document.getElementById("view-price").textContent = `Rs. ${Number(selectedProduct.price).toLocaleString()}`;
    document.getElementById("view-old-price").textContent = selectedProduct.oldPrice ?? "Not set";
    document.getElementById("view-stock").textContent = String(selectedProduct.stock ?? 0);
    document.getElementById("view-tags").textContent = (selectedProduct.tags || []).join(", ") || "None";
    document.getElementById("view-best-seller").textContent =
      selectedProduct.isBestSeller ? "Yes" : "No";
    document.getElementById("view-status").textContent =
      selectedProduct.isActive ? "Active" : "Draft";
    showModal("view-modal");
  } catch (error) {
    showStatus(error.message, true);
  }
}

function editProduct(product) {
  selectedProduct = product;
  productForm.reset();
  document.getElementById("form-title").textContent = "Edit Product";
  document.getElementById("image-help").textContent =
    "Leave both image fields empty to keep the current image.";
  document.getElementById("active-field").classList.remove("hidden");
  document.getElementById("form-error").classList.add("hidden");

  productForm.elements.name.value = product.name || "";
  productForm.elements.category.value = product.category || "";
  // Price field holds the original price. If the product has an oldPrice
  // (original price on record), show it; otherwise show the current price.
  productForm.elements.price.value = product.oldPrice ?? product.price ?? "";
  productForm.elements.discountPercentage.value = product.discountPercentage ?? 0;
  productForm.elements.stock.value = product.stock ?? 0;
  productForm.elements.tags.value = (product.tags || []).join(", ");
  productForm.elements.description.value = product.description || "";
  productForm.elements.isBestSeller.checked = Boolean(product.isBestSeller);
  productForm.elements.isActive.checked = Boolean(product.isActive);
  const imageUrl = getProductImageUrl(product);
  const imagePreview = document.getElementById("form-image-preview");
  imagePreview.classList.toggle("hidden", !imageUrl);
  imagePreview.classList.toggle("flex", Boolean(imageUrl));
  if (imageUrl) {
    document.getElementById("form-image").src = imageUrl;
    document.getElementById("form-image").alt = `${product.name} image`;
  }
  hideModal("view-modal");
  showModal("form-modal");
}

function addProduct() {
  selectedProduct = null;
  productForm.reset();
  document.getElementById("form-title").textContent = "Add New Product";
  document.getElementById("image-help").textContent =
    "Choose an image file or enter an image URL.";
  document.getElementById("active-field").classList.add("hidden");
  document.getElementById("form-error").classList.add("hidden");
  document.getElementById("form-image-preview").classList.add("hidden");
  showModal("form-modal");
}

async function saveProduct(event) {
  event.preventDefault();
  const errorMessage = document.getElementById("form-error");
  const imageFile = document.getElementById("product-image-file").files[0];
  const imageUrl = document.getElementById("product-image-url").value.trim();

  if (!selectedProduct && !imageFile && !imageUrl) {
    showFormError("Choose an image file or enter an image URL.");
    return;
  }

  const formData = new FormData(productForm);
  formData.delete("image-file");
  formData.delete("image-url");
  formData.delete("image");
  if (imageFile) formData.append("image", imageFile);
  else if (imageUrl) formData.append("image", imageUrl);
  formData.set("isBestSeller", String(productForm.elements.isBestSeller.checked));
  formData.set("isActive", String(productForm.elements.isActive.checked));

  try {
    const editing = Boolean(selectedProduct);
    const path = editing
      ? `/products/${encodeURIComponent(getId(selectedProduct))}`
      : "/products";
    await request(path, {
      method: editing ? "PATCH" : "POST",
      body: formData,
    });
    hideModal("form-modal");
    await loadProducts();
    showStatus(editing ? "Product updated." : "Product created as a draft.");
  } catch (error) {
    showFormError(error.message);
  }
}

function askDelete(product) {
  productToDelete = product;
  document.getElementById("delete-message").textContent =
    `Are you sure you want to delete ${product.name}? This action cannot be undone.`;
  hideModal("view-modal");
  showModal("delete-modal");
}

async function deleteProduct() {
  if (!productToDelete) return;
  try {
    await request(`/products/${encodeURIComponent(getId(productToDelete))}`, {
      method: "DELETE",
    });
    hideModal("delete-modal");
    productToDelete = null;
    selectedProduct = null;
    await loadProducts();
    showStatus("Product deleted.");
  } catch (error) {
    hideModal("delete-modal");
    showStatus(error.message, true);
  }
}

document.getElementById("add-product-button").addEventListener("click", addProduct);
document.getElementById("product-search").addEventListener("input", renderProducts);
document.getElementById("category-filter").addEventListener("change", renderProducts);
document.getElementById("view-edit-button").addEventListener("click", () => {
  if (selectedProduct) editProduct(selectedProduct);
});
document.getElementById("view-delete-button").addEventListener("click", () => {
  if (selectedProduct) askDelete(selectedProduct);
});
document.getElementById("confirm-delete").addEventListener("click", deleteProduct);
document.getElementById("logout-button").addEventListener("click", async () => {
  try {
    await request("/Logout", { method: "DELETE" });
    window.location.replace("/Admin/login.html");
  } catch (error) {
    showStatus(error.message, true);
  }
});
productForm.addEventListener("submit", saveProduct);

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

async function loadAdmin() {
  try {
    const admin = await request("/getMe");
    if (!admin || admin.role !== "admin") {
      window.location.replace("/Admin/login.html");
      return;
    }
    document.getElementById("admin-name").textContent = admin.name || admin.email;
    await loadProducts();
  } catch (error) {
    showStatus(error.message, true);
  }
}

loadAdmin();
