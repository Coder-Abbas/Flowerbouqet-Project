(() => {
    const PRODUCTS_URL = "http://localhost:3000/api/v1/products/Allproducts";
    const CART_URL = "http://localhost:3000/api/v1/cart";
    const PAGE_SIZE = 12;
    const API_PAGE_SIZE = 50;
    const WHATSAPP_NUMBER = "923000000000";

    const template = document.getElementById("product-card-template");
    const productsContainer = document.getElementById("shop-products");
    const status = document.getElementById("shop-status");
    const resultCount = document.getElementById("shop-result-count");
    const sortSelect = document.getElementById("shop-sort");
    const loadMoreButton = document.getElementById("shop-load-more");

    if (!template || !productsContainer) return;

    const filterSidebar = document.getElementById("shop-filter-sidebar");
    const filterOverlay = document.getElementById("shop-filter-overlay");
    const cartSidebar = document.getElementById("cart-sidebar");
    const cartOverlay = document.getElementById("cart-overlay");
    const cartItemsElement = document.getElementById("cart-items");
    const cartSubtotal = document.getElementById("cart-subtotal");

    let allProducts = [];
    let visibleProducts = PAGE_SIZE;
    let cartItems = [];

    function formatPrice(price) {
        return `Rs. ${Number(price || 0).toLocaleString("en-PK")}`;
    }

    async function readResponse(response, fallbackMessage) {
        const result = await response.json();

        if (!response.ok || result.success === false) {
            const error = new Error(result.message || fallbackMessage);
            error.status = response.status;
            throw error;
        }

        return result;
    }

    async function fetchAllProducts() {
        const products = [];
        let page = 1;
        let totalPages = 1;

        while (page <= totalPages) {
            const query = new URLSearchParams({
                page: String(page),
                limit: String(API_PAGE_SIZE),
            });
            const response = await fetch(`${PRODUCTS_URL}?${query}`);
            const result = await readResponse(response, "Unable to load products.");

            if (!Array.isArray(result.data)) {
                throw new Error("The products response has an invalid format.");
            }

            products.push(...result.data);
            totalPages = Math.max(1, Number(result.totalPages) || 1);
            page += 1;
        }

        return products;
    }

    function getCategoryName(product) {
        if (typeof product.category === "string") return product.category;
        return product.category?.name || "Other";
    }

    function buildCategoryFilters() {
        const container = document.getElementById("shop-category-filters");
        if (!container) return;

        container.replaceChildren();

        const categories = [...new Set(allProducts.map(getCategoryName))]
            .filter(Boolean)
            .sort((first, second) => first.localeCompare(second));

        categories.forEach((category) => {
            const label = document.createElement("label");
            label.className = "flex cursor-pointer items-center gap-2";

            const checkbox = document.createElement("input");
            checkbox.type = "checkbox";
            checkbox.name = "shop-category";
            checkbox.value = category;
            checkbox.className = "h-4 w-4 accent-[#0f3828]";

            const text = document.createElement("span");
            text.textContent = category;

            label.append(checkbox, text);
            container.appendChild(label);
        });
    }

    function createCard(product) {
        const card = template.content.firstElementChild.cloneNode(true);
        const image = card.querySelector("[data-product-image]");
        const fallback = card.querySelector("[data-image-fallback]");
        const name = product.name || "Unnamed product";
        const price = Number(product.price) || 0;
        const addButton = card.querySelector("[data-add-to-cart]");
        const feedback = card.querySelector("[data-card-feedback]");
        const outOfStock =
            Number.isFinite(Number(product.stock)) && Number(product.stock) < 1;

        card.querySelector("[data-product-name]").textContent = name;
        card.querySelector("[data-product-price]").textContent = formatPrice(price);
        addButton.dataset.productId = product._id;
        addButton.disabled = outOfStock;
        addButton.textContent = outOfStock ? "Out of Stock" : "Add To Cart";
        feedback.textContent = "";

        const hasSale =
            product.oldPrice !== null &&
            product.oldPrice !== undefined &&
            Number(product.oldPrice) > price;

        if (hasSale) {
            const oldPrice = card.querySelector("[data-old-price]");
            oldPrice.textContent = formatPrice(product.oldPrice);
            oldPrice.hidden = false;
            card.querySelector("[data-sale-badge]").hidden = false;
        }

        image.alt = name;
        image.addEventListener("error", () => {
            image.classList.add("hidden");
            fallback.classList.remove("hidden");
            fallback.classList.add("flex");
        }, { once: true });

        if (product.image) {
            image.src = product.image;
        } else {
            image.classList.add("hidden");
            fallback.classList.remove("hidden");
            fallback.classList.add("flex");
        }

        const message = `Hello! I want to order ${name}. Price: ${formatPrice(price)}`;
        card.querySelector("[data-whatsapp-order]").href =
            `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;

        return card;
    }

    function getFilteredAndSortedProducts() {
        const selectedCategories = new Set(
            [...document.querySelectorAll('input[name="shop-category"]:checked')]
                .map((input) => input.value)
        );
        const minValue = document.getElementById("shop-min-price").value;
        const maxValue = document.getElementById("shop-max-price").value;
        const minimum = minValue === "" ? null : Number(minValue);
        const maximum = maxValue === "" ? null : Number(maxValue);

        const products = allProducts.filter((product) => {
            const price = Number(product.price) || 0;
            const matchesCategory =
                selectedCategories.size === 0 ||
                selectedCategories.has(getCategoryName(product));
            const matchesMinimum = minimum === null || price >= minimum;
            const matchesMaximum = maximum === null || price <= maximum;

            return matchesCategory && matchesMinimum && matchesMaximum;
        });

        switch (sortSelect.value) {
            case "popular":
                products.sort(
                    (first, second) =>
                        Number(second.isBestSeller) - Number(first.isBestSeller)
                );
                break;
            case "newest":
                products.sort(
                    (first, second) =>
                        new Date(second.createdAt).getTime() -
                        new Date(first.createdAt).getTime()
                );
                break;
            case "price-low":
                products.sort((first, second) => Number(first.price) - Number(second.price));
                break;
            case "price-high":
                products.sort((first, second) => Number(second.price) - Number(first.price));
                break;
        }

        return products;
    }

    function updateFilterCount() {
        const count = document.getElementById("shop-filter-count");
        const categories = document.querySelectorAll('input[name="shop-category"]:checked').length;
        const hasMinimum = document.getElementById("shop-min-price").value !== "";
        const hasMaximum = document.getElementById("shop-max-price").value !== "";
        const activeFilters = categories + Number(hasMinimum) + Number(hasMaximum);

        count.textContent = String(activeFilters);
        count.classList.toggle("hidden", activeFilters === 0);
    }

    function renderProducts() {
        const products = getFilteredAndSortedProducts();
        const shownProducts = products.slice(0, visibleProducts);

        productsContainer.replaceChildren(...shownProducts.map(createCard));
        resultCount.textContent = products.length
            ? `Showing 1-${shownProducts.length} of ${products.length} results`
            : "Showing 0 results";

        if (products.length === 0) {
            status.textContent = allProducts.length
                ? "No products match your filters."
                : "No products are available right now.";
            status.classList.remove("hidden");
        } else {
            status.textContent = "";
            status.classList.add("hidden");
        }

        loadMoreButton.classList.toggle("hidden", shownProducts.length >= products.length);
    }

    function setHeaderCart(totalItems = 0, totalPrice = 0) {
        ["desktop-cart-count", "mobile-cart-count"].forEach((id) => {
            const count = document.getElementById(id);
            if (count) count.textContent = String(totalItems);
        });

        ["desktop-cart-price", "mobile-cart-price"].forEach((id) => {
            const price = document.getElementById(id);
            if (price) price.textContent = formatPrice(totalPrice);
        });

        if (cartSubtotal) cartSubtotal.textContent = formatPrice(totalPrice);
    }

    function renderCart(items) {
        cartItems = Array.isArray(items) ? items : [];
        cartItemsElement.replaceChildren();

        if (cartItems.length === 0) {
            const emptyMessage = document.createElement("p");
            emptyMessage.className = "mt-10 text-center text-gray-500";
            emptyMessage.textContent = "Your cart is empty.";
            cartItemsElement.appendChild(emptyMessage);
            return;
        }

        cartItems.forEach((item) => {
            const product = item.product;
            if (!product) return;

            const row = document.createElement("article");
            row.className = "flex gap-3 border-b border-gray-100 py-4";

            const image = document.createElement("img");
            image.src = product.image || "";
            image.alt = product.name || "Product";
            image.className = "h-16 w-16 shrink-0 rounded object-cover";
            image.addEventListener("error", () => image.classList.add("hidden"), { once: true });

            const details = document.createElement("div");
            details.className = "min-w-0 flex-1";

            const name = document.createElement("p");
            name.className = "line-clamp-2 text-sm font-semibold text-gray-900";
            name.textContent = product.name || "Product";

            const price = document.createElement("p");
            price.className = "mt-1 text-sm text-gray-600";
            price.textContent = formatPrice(item.subtotal);

            const actions = document.createElement("div");
            actions.className = "mt-2 flex items-center gap-2";
            actions.append(
                createCartButton("minus", product._id, "Decrease quantity", "−"),
                Object.assign(document.createElement("span"), {
                    className: "min-w-5 text-center text-sm",
                    textContent: String(item.quantity),
                }),
                createCartButton("plus", product._id, "Increase quantity", "+"),
                createCartButton("remove", product._id, "Remove product", "Remove")
            );

            details.append(name, price, actions);
            row.append(image, details);
            cartItemsElement.appendChild(row);
        });
    }

    function createCartButton(action, productId, label, text) {
        const button = document.createElement("button");
        button.type = "button";
        button.dataset.cartAction = action;
        button.dataset.productId = productId;
        button.setAttribute("aria-label", label);
        button.className =
            action === "remove"
                ? "ml-auto text-xs text-red-600 hover:underline"
                : "flex h-7 w-7 items-center justify-center rounded border border-gray-300 text-gray-700 hover:bg-gray-100";
        button.textContent = text;
        return button;
    }

    async function loadCart() {
        const response = await fetch(CART_URL, { credentials: "include" });

        if (response.status === 401) {
            renderCart([]);
            setHeaderCart();
            return;
        }

        const result = await readResponse(response, "Unable to load your cart.");
        renderCart(result.items);
        setHeaderCart(Number(result.totalItems) || 0, Number(result.totalPrice) || 0);
    }

    async function updateCart(url, method, body) {
        const response = await fetch(url, {
            method,
            credentials: "include",
            headers: body ? { "Content-Type": "application/json" } : undefined,
            body: body ? JSON.stringify(body) : undefined,
        });

        if (response.status === 401) {
            const error = new Error("Please log in to update your cart.");
            error.status = response.status;
            throw error;
        }

        await readResponse(response, "Unable to update your cart.");
        await loadCart();
    }

    function openFilterSidebar() {
        filterSidebar.classList.remove("-translate-x-full");
        filterSidebar.setAttribute("aria-hidden", "false");
        filterOverlay.classList.remove("hidden");
        document.getElementById("shop-filter-open").setAttribute("aria-expanded", "true");
    }

    function closeFilterSidebar() {
        filterSidebar.classList.add("-translate-x-full");
        filterSidebar.setAttribute("aria-hidden", "true");
        filterOverlay.classList.add("hidden");
        document.getElementById("shop-filter-open").setAttribute("aria-expanded", "false");
    }

    async function openCartSidebar() {
        closeFilterSidebar();
        cartSidebar.classList.remove("translate-x-full");
        cartSidebar.setAttribute("aria-hidden", "false");
        cartOverlay.classList.remove("hidden");

        try {
            await loadCart();
        } catch (error) {
            console.error("Could not load shopping cart:", error);
            const message = document.createElement("p");
            message.className = "text-center text-sm text-red-600";
            message.textContent = error.message || "Unable to load your cart.";
            cartItemsElement.replaceChildren(message);
        }
    }

    function closeCartSidebar() {
        cartSidebar.classList.add("translate-x-full");
        cartSidebar.setAttribute("aria-hidden", "true");
        cartOverlay.classList.add("hidden");
    }

    productsContainer.addEventListener("click", async (event) => {
        const button = event.target.closest("[data-add-to-cart]");
        if (!button || button.disabled) return;

        const feedback = button.parentElement.querySelector("[data-card-feedback]");
        const productId = button.dataset.productId;
        button.disabled = true;
        button.textContent = "Adding...";
        feedback.textContent = "";

        try {
            const response = await fetch(`${CART_URL}/add`, {
                method: "POST",
                credentials: "include",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ productId, quantity: 1 }),
            });

            if (response.status === 401) {
                feedback.textContent = "Please log in to add products to your cart.";
                return;
            }

            await readResponse(response, "Unable to add this product.");
            await loadCart();
            feedback.textContent = "Added to cart.";
        } catch (error) {
            console.error("Could not add product to cart:", error);
            feedback.textContent = error.message || "Unable to add this product.";
        } finally {
            button.disabled = false;
            button.textContent = "Add To Cart";
        }
    });

    cartItemsElement.addEventListener("click", async (event) => {
        const button = event.target.closest("[data-cart-action]");
        if (!button) return;

        const item = cartItems.find(
            (cartItem) => cartItem.product?._id === button.dataset.productId
        );
        if (!item) return;

        const action = button.dataset.cartAction;
        const productId = encodeURIComponent(button.dataset.productId);
        const url = `${CART_URL}/${action === "remove" ? "remove" : "update"}/${productId}`;
        const method = action === "remove" || (action === "minus" && item.quantity <= 1)
            ? "DELETE"
            : "PATCH";

        try {
            if (method === "DELETE") {
                await updateCart(url, method);
            } else {
                const quantity = item.quantity + (action === "plus" ? 1 : -1);
                await updateCart(url, method, { quantity });
            }
        } catch (error) {
            console.error("Could not update shopping cart:", error);
            const message = document.createElement("p");
            message.className = "mb-3 text-center text-sm text-red-600";
            message.textContent = error.message || "Unable to update your cart.";
            cartItemsElement.prepend(message);
        }
    });

    document.getElementById("shop-filter-open").addEventListener("click", openFilterSidebar);
    document.getElementById("shop-filter-close").addEventListener("click", closeFilterSidebar);
    filterOverlay.addEventListener("click", closeFilterSidebar);

    document.getElementById("shop-filter-apply").addEventListener("click", () => {
        const minValue = document.getElementById("shop-min-price").value;
        const maxValue = document.getElementById("shop-max-price").value;
        const minimum = minValue === "" ? null : Number(minValue);
        const maximum = maxValue === "" ? null : Number(maxValue);

        if (
            (minimum !== null && (!Number.isFinite(minimum) || minimum < 0)) ||
            (maximum !== null && (!Number.isFinite(maximum) || maximum < 0)) ||
            (minimum !== null && maximum !== null && minimum > maximum)
        ) {
            status.textContent = "Enter a valid price range.";
            status.classList.remove("hidden");
            return;
        }

        visibleProducts = PAGE_SIZE;
        updateFilterCount();
        renderProducts();
        closeFilterSidebar();
    });

    document.getElementById("shop-filter-clear").addEventListener("click", () => {
        document.querySelectorAll('input[name="shop-category"]').forEach((checkbox) => {
            checkbox.checked = false;
        });
        document.getElementById("shop-min-price").value = "";
        document.getElementById("shop-max-price").value = "";
        visibleProducts = PAGE_SIZE;
        updateFilterCount();
        renderProducts();
    });

    sortSelect.addEventListener("change", () => {
        visibleProducts = PAGE_SIZE;
        renderProducts();
    });

    loadMoreButton.addEventListener("click", () => {
        visibleProducts += PAGE_SIZE;
        renderProducts();
    });

    document.getElementById("desktop-cart-btn").addEventListener("click", openCartSidebar);
    document.getElementById("mobile-cart-btn").addEventListener("click", openCartSidebar);
    document.getElementById("close-cart").addEventListener("click", closeCartSidebar);
    cartOverlay.addEventListener("click", closeCartSidebar);

    document.addEventListener("keydown", (event) => {
        if (event.key === "Escape") {
            closeFilterSidebar();
            closeCartSidebar();
        }
    });

    document.addEventListener("auth:logged-out", () => {
        renderCart([]);
        setHeaderCart();
        closeCartSidebar();
    });

    async function initializeShop() {
        status.textContent = "Loading products...";
        status.classList.remove("hidden");

        try {
            allProducts = await fetchAllProducts();
            buildCategoryFilters();
            renderProducts();
        } catch (error) {
            console.error("Could not initialize shop:", error);
            productsContainer.replaceChildren();
            resultCount.textContent = "Products could not be loaded.";
            status.textContent = error.message || "Unable to load products. Please try again.";
            status.classList.remove("hidden");
            loadMoreButton.classList.add("hidden");
        }

        try {
            await loadCart();
        } catch (error) {
            console.error("Could not load initial cart:", error);
            setHeaderCart();
        }
    }

    initializeShop();
})();
