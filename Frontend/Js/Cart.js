(() => {
    const CART_URL = "http://localhost:3000/api/v1/cart";
    const formatPrice = (price) => `Rs ${Number(price || 0).toLocaleString("en-PK")}`;
    let cartItems = [];

    const overlay = document.createElement("div");
    overlay.id = "site-cart-overlay";
    overlay.className = "fixed inset-0 z-[60] hidden bg-black/40";

    const sidebar = document.createElement("aside");
    sidebar.id = "site-cart-sidebar";
    sidebar.className =
        "fixed right-0 top-0 z-[70] flex h-full w-full max-w-[660px] translate-x-full flex-col bg-white text-[#343a40] shadow-xl transition-transform duration-300";
    sidebar.setAttribute("aria-label", "Shopping cart");
    sidebar.setAttribute("aria-hidden", "true");
    sidebar.innerHTML = `
      <div class="flex min-h-[68px] items-center justify-between border-b border-gray-200 px-6">
        <h2 class="text-lg font-medium">Shopping Cart</h2>
        <button id="site-cart-close" type="button" aria-label="Close shopping cart" class="flex h-12 w-12 items-center justify-center rounded-md border border-gray-300 text-xl text-gray-800 hover:bg-gray-50">
          <i class="fa-solid fa-xmark"></i>
        </button>
      </div>
      <div id="site-cart-items" class="min-h-0 flex-1 overflow-y-auto px-6"></div>
      <div class="border-t border-gray-200">
        <div class="flex justify-between px-6 py-3 text-base">
          <span>Subtotal:</span>
          <span id="site-cart-subtotal">Rs 0</span>
        </div>
        <div class="grid gap-4 border-t border-gray-200 px-6 py-6">
          <a href="/cart.html" class="flex min-h-11 items-center justify-center rounded-md border border-[#267b54] text-base font-semibold text-[#0f3828] transition hover:bg-[#eef6f1]">View Cart</a>
          <a href="/checkout.html" class="flex min-h-11 items-center justify-center rounded-md border border-[#267b54] text-base font-semibold text-[#0f3828] transition hover:bg-[#eef6f1]">Checkout</a>
        </div>
      </div>`;
    document.body.append(overlay, sidebar);

    const itemsElement = sidebar.querySelector("#site-cart-items");
    const subtotalElement = sidebar.querySelector("#site-cart-subtotal");
    const pageItemsElement = document.getElementById("cart-page-items");
    const pageSubtotalElement = document.getElementById("cart-page-subtotal");
    const pageItemCountElement = document.getElementById("cart-page-item-count");

    function setHeaderCart(totalItems = 0, totalPrice = 0) {
        ["desktop-cart-count", "mobile-cart-count"].forEach((id) => {
            const element = document.getElementById(id);
            if (element) element.textContent = String(totalItems);
        });
        ["desktop-cart-price", "mobile-cart-price"].forEach((id) => {
            const element = document.getElementById(id);
            if (element) element.textContent = formatPrice(totalPrice);
        });
        subtotalElement.textContent = formatPrice(totalPrice);
        if (pageSubtotalElement) pageSubtotalElement.textContent = formatPrice(totalPrice);
        if (pageItemCountElement) pageItemCountElement.textContent = String(totalItems);
    }

    function createCartAction(productId) {
        const button = document.createElement("button");
        button.type = "button";
        button.dataset.cartAction = "remove";
        button.dataset.productId = productId;
        button.setAttribute("aria-label", "Remove product");
        button.className =
            "ml-auto flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-gray-400 text-lg leading-none text-gray-500 transition hover:border-gray-700 hover:text-gray-900";
        button.textContent = "×";
        return button;
    }

    function renderCartList(container, items, notLoggedIn) {
        if (!container) return;
        if (items.length === 0) {
            const message = document.createElement("div");
            message.className = "py-12 text-center text-sm text-gray-600";
            message.append(document.createTextNode("Your cart is empty."));
            if (notLoggedIn) {
                const loginLink = document.createElement("a");
                loginLink.href = "/login.html";
                loginLink.className = "ml-1 font-semibold text-[#0f3828] underline";
                loginLink.textContent = "Log in";
                message.append(loginLink, " to view your cart.");
            }
            container.replaceChildren(message);
            return;
        }

        const rows = items.flatMap((item) => {
            const product = item.product;
            if (!product) return [];

            const row = document.createElement("article");
            row.className = "flex min-h-[102px] items-center gap-4 border-b border-gray-200 py-4";

            const image = document.createElement("img");
            image.src = product.image || "";
            image.alt = product.name || "Product";
            image.className = "h-[72px] w-[72px] shrink-0 bg-gray-100 object-cover";
            image.addEventListener("error", () => {
                image.removeAttribute("src");
                image.classList.add("invisible");
            }, { once: true });

            const details = document.createElement("div");
            details.className = "min-w-0 flex-1";
            const name = document.createElement("p");
            name.className = "line-clamp-2 text-base font-medium leading-6 text-[#252b35]";
            name.textContent = product.name || "Product";
            const price = document.createElement("p");
            price.className = "mt-1 text-base text-[#505960]";
            price.textContent = `${item.quantity} × ${formatPrice(product.price)}`;

            details.append(name, price);
            row.append(image, details, createCartAction(product._id));
            return [row];
        });

        container.replaceChildren(...rows);
    }

    function renderCart(items, notLoggedIn = false) {
        cartItems = Array.isArray(items) ? items : [];
        renderCartList(itemsElement, cartItems, notLoggedIn);
        renderCartList(pageItemsElement, cartItems, notLoggedIn);
    }

    async function readResponse(response, fallbackMessage) {
        const result = await response.json();
        if (response.status === 401) {
            const error = new Error("Please log in to use your cart.");
            error.status = 401;
            throw error;
        }
        if (response.status === 403) {
            const error = new Error(fallbackMessage);
            error.status = 403;
            throw error;
        }
        if (!response.ok || result.success === false) {
            throw new Error(result.message || fallbackMessage);
        }
        return result;
    }

    async function loadCart() {
        const response = await fetch(CART_URL, { credentials: "include" });
        if (response.status === 401) {
            renderCart([], true);
            setHeaderCart();
            return;
        }
        if (response.status === 403) {
            renderCart([]);
            setHeaderCart();
            return;
        }

        const result = await readResponse(response, "Unable to load your cart.");
        renderCart(result.items);
        setHeaderCart(Number(result.totalItems) || 0, Number(result.totalPrice) || 0);
    }

    function openCart() {
        const filterSidebar = document.getElementById("shop-filter-sidebar");
        const filterOverlay = document.getElementById("shop-filter-overlay");
        if (filterSidebar) {
            filterSidebar.classList.add("-translate-x-full");
            filterSidebar.setAttribute("aria-hidden", "true");
            filterOverlay?.classList.add("hidden");
            document.getElementById("shop-filter-open")?.setAttribute("aria-expanded", "false");
        }

        sidebar.classList.remove("translate-x-full");
        sidebar.setAttribute("aria-hidden", "false");
        overlay.classList.remove("hidden");
        loadCart().catch((error) => {
            console.error("Could not load shopping cart:", error);
            itemsElement.textContent = error.message || "Unable to load your cart.";
            window.showToast(error.message || "Unable to load your cart.", "error");
        });
    }

    function closeCart() {
        sidebar.classList.add("translate-x-full");
        sidebar.setAttribute("aria-hidden", "true");
        overlay.classList.add("hidden");
    }

    async function updateCartItem(productId, action, quantity) {
        const isRemove = action === "remove" || (action === "minus" && quantity <= 1);
        const method = isRemove ? "DELETE" : "PATCH";
        const route = isRemove ? "remove" : "update";
        const response = await fetch(
            `${CART_URL}/${route}/${encodeURIComponent(productId)}`,
            {
                method,
                credentials: "include",
                headers: isRemove ? undefined : { "Content-Type": "application/json" },
                body: isRemove ? undefined : JSON.stringify({
                    quantity: quantity + (action === "plus" ? 1 : -1),
                }),
            }
        );
        await readResponse(response, "Unable to update your cart.");
        await loadCart();
        window.showToast("Cart updated.");
    }

    document.querySelectorAll("#desktop-cart-btn, #mobile-cart-btn").forEach((button) => {
        button.addEventListener("click", openCart);
    });
    sidebar.querySelector("#site-cart-close").addEventListener("click", closeCart);
    overlay.addEventListener("click", closeCart);

    document.addEventListener("keydown", (event) => {
        if (event.key === "Escape") closeCart();
    });

    [itemsElement, pageItemsElement].filter(Boolean).forEach((container) => {
        container.addEventListener("click", async (event) => {
            const button = event.target.closest("[data-cart-action]");
            if (!button) return;
            const item = cartItems.find(
                (cartItem) => cartItem.product?._id === button.dataset.productId
            );
            if (!item) return;

            try {
                await updateCartItem(button.dataset.productId, button.dataset.cartAction, item.quantity);
            } catch (error) {
                console.error("Could not update shopping cart:", error);
                window.showToast(error.message || "Unable to update your cart.", "error");
            }
        });
    });

    document.addEventListener("click", async (event) => {
        const button = event.target.closest("[data-add-to-cart]");
        if (!button || button.disabled || !button.dataset.productId) return;

        event.preventDefault();
        const originalText = button.textContent.trim();
        button.disabled = true;
        button.textContent = "Adding...";

        try {
            const response = await fetch(`${CART_URL}/add`, {
                method: "POST",
                credentials: "include",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    productId: button.dataset.productId,
                    quantity: Number(button.dataset.quantity) || 1,
                }),
            });
            await readResponse(response, "Unable to add this product.");
            await loadCart();
            window.showToast("Added to cart.");
        } catch (error) {
            if (error.status === 401) {
                window.showToast(
                    "Please log in to add products to your cart.",
                    "error",
                    { label: "Log in", href: "/login.html" }
                );
            } else {
                console.error("Could not add product to cart:", error);
                window.showToast(error.message || "Unable to add this product.", "error");
            }
        } finally {
            button.disabled = false;
            button.textContent = originalText;
        }
    });

    document.addEventListener("auth:logged-out", () => {
        renderCart([], true);
        setHeaderCart();
        closeCart();
    });

    loadCart().catch((error) => {
        console.error("Could not load initial cart:", error);
        setHeaderCart();
        if (pageItemsElement) {
            pageItemsElement.textContent = error.message || "Unable to load your cart.";
        }
    });
})();
