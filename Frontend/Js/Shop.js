(() => {
    const PRODUCTS_URL = "http://localhost:3000/api/v1/products/Allproducts";
    const PAGE_SIZE = 12;
    const API_PAGE_SIZE = 50;
    const WHATSAPP_NUMBER = "923000000000";
    const PRODUCT_PAGE_URL = "http://localhost:3000/product";

    const template = document.getElementById("product-card-template");
    const productsContainer = document.getElementById("shop-products");
    const status = document.getElementById("shop-status");
    const resultCount = document.getElementById("shop-result-count");
    const sortSelect = document.getElementById("shop-sort");
    const loadMoreButton = document.getElementById("shop-load-more");
    const searchForm = document.getElementById("shop-search-form");
    const searchInput = document.getElementById("shop-search-input");
    const minimumPriceInput = document.getElementById("shop-min-price");
    const maximumPriceInput = document.getElementById("shop-max-price");
    const minimumPriceRange = document.getElementById("shop-min-range");
    const maximumPriceRange = document.getElementById("shop-max-range");
    const inStockFilter = document.getElementById("shop-in-stock");

    if (!template || !productsContainer) return;

    const filterSidebar = document.getElementById("shop-filter-sidebar");
    const filterOverlay = document.getElementById("shop-filter-overlay");

    let allProducts = [];
    let visibleProducts = PAGE_SIZE;
    const pageQuery = new URLSearchParams(window.location.search);
    let activeSearchTerm = (pageQuery.get("q") || "").trim();
    const initialCategory = (pageQuery.get("category") || "").trim().toLocaleLowerCase();
    let priceBounds = { minimum: 0, maximum: 0 };
    searchInput.value = activeSearchTerm;

    function formatPrice(price) {
        return `Rs. ${Number(price || 0).toLocaleString("en-PK")}`;
    }

    function getProductPageUrl(product) {
        const slug = (product.name || "product")
            .normalize("NFKD")
            .replace(/[\u0300-\u036f]/g, "")
            .toLocaleLowerCase()
            .replace(/[^a-z0-9]+/g, "-")
            .replace(/^-|-$/g, "");
        return `${PRODUCT_PAGE_URL}/${encodeURIComponent(slug)}?id=${encodeURIComponent(product._id)}`;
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
        const category =
            typeof product.category === "string"
                ? product.category
                : product.category?.name || "Other";
        const normalizedCategory = category.trim().replace(/\s+/g, " ");
        return /^cakes?$/i.test(normalizedCategory) ? "Cakes" : normalizedCategory;
    }

    function buildCategoryFilters() {
        const container = document.getElementById("shop-category-filters");
        if (!container) return;

        container.replaceChildren();

        const categories = [
            ...new Map(
                allProducts
                    .map(getCategoryName)
                    .filter(Boolean)
                    .map((category) => [category.toLocaleLowerCase(), category])
            ).values(),
        ].sort((first, second) => first.localeCompare(second));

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

    function setupPriceRange() {
        const prices = allProducts
            .map((product) => Number(product.price))
            .filter((price) => Number.isFinite(price) && price >= 0);

        priceBounds = prices.length
            ? { minimum: 0, maximum: Math.max(...prices) }
            : { minimum: 0, maximum: 0 };

        [minimumPriceInput, minimumPriceRange].forEach((input) => {
            input.min = String(priceBounds.minimum);
            input.max = String(priceBounds.maximum);
        });
        [maximumPriceInput, maximumPriceRange].forEach((input) => {
            input.min = String(priceBounds.minimum);
            input.max = String(priceBounds.maximum);
        });

        minimumPriceInput.value = String(priceBounds.minimum);
        maximumPriceInput.value = String(priceBounds.maximum);
        minimumPriceRange.value = String(priceBounds.minimum);
        maximumPriceRange.value = String(priceBounds.maximum);
    }

    function syncPriceRanges(source) {
        let minimum = Number(minimumPriceInput.value);
        let maximum = Number(maximumPriceInput.value);

        if (source === minimumPriceRange.id) {
            minimum = Number(minimumPriceRange.value);
            if (minimum > maximum) maximum = minimum;
        } else if (source === maximumPriceRange.id) {
            maximum = Number(maximumPriceRange.value);
            if (maximum < minimum) minimum = maximum;
        } else if (minimum > maximum) {
            return;
        }

        minimumPriceInput.value = String(minimum);
        maximumPriceInput.value = String(maximum);
        minimumPriceRange.value = String(minimum);
        maximumPriceRange.value = String(maximum);
    }

    function createCard(product) {
        const card = template.content.firstElementChild.cloneNode(true);
        const image = card.querySelector("[data-product-image]");
        const fallback = card.querySelector("[data-image-fallback]");
        const name = product.name || "Unnamed product";
        const price = Number(product.price) || 0;
        const addButton = card.querySelector("[data-add-to-cart]");
        const outOfStock =
            Number.isFinite(Number(product.stock)) && Number(product.stock) < 1;

        card.querySelector("[data-product-name]").textContent = name;
        const productUrl = getProductPageUrl(product);
        card.querySelector("[data-product-image-link]").href = productUrl;
        card.querySelector("[data-product-title-link]").href = productUrl;
        card.querySelector("[data-product-price]").textContent = formatPrice(price);
        addButton.dataset.productId = product._id;
        addButton.disabled = outOfStock;
        addButton.textContent = outOfStock ? "Out of Stock" : "Add To Cart";

        const discountPercentage = Number(product.discountPercentage || 0);
        const hasDiscount = discountPercentage > 0 && discountPercentage <= 100;
        const hasLegacySale =
            product.oldPrice !== null &&
            product.oldPrice !== undefined &&
            Number(product.oldPrice) > price;

        if (hasDiscount || hasLegacySale) {
            const oldPriceEl = card.querySelector("[data-old-price]");
            const badgeEl = card.querySelector("[data-sale-badge]");
            oldPriceEl.textContent = formatPrice(product.oldPrice ?? price);
            badgeEl.textContent = hasDiscount ? `${discountPercentage}% OFF` : "Sale!";
            oldPriceEl.hidden = false;
            badgeEl.hidden = false;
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
                .map((input) => input.value.toLocaleLowerCase())
        );
        const minValue = minimumPriceInput.value;
        const maxValue = maximumPriceInput.value;
        const minimum = minValue === "" ? null : Number(minValue);
        const maximum = maxValue === "" ? null : Number(maxValue);
        const searchTerm = activeSearchTerm.toLocaleLowerCase();

        const products = allProducts.filter((product) => {
            const price = Number(product.price) || 0;
            const category = getCategoryName(product);
            const searchableText = [
                product.name,
                product.description,
                category,
            ].filter(Boolean).join(" ").toLocaleLowerCase();
            const matchesCategory =
                selectedCategories.size === 0 ||
                selectedCategories.has(category.toLocaleLowerCase());
            const matchesMinimum = minimum === null || price >= minimum;
            const matchesMaximum = maximum === null || price <= maximum;
            const matchesSearch = !searchTerm || searchableText.includes(searchTerm);
            const matchesAvailability =
                !inStockFilter.checked || Number(product.stock) > 0;

            return (
                matchesCategory &&
                matchesMinimum &&
                matchesMaximum &&
                matchesSearch &&
                matchesAvailability
            );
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
        const hasMinimum = Number(minimumPriceInput.value) > priceBounds.minimum;
        const hasMaximum = Number(maximumPriceInput.value) < priceBounds.maximum;
        const activeFilters =
            categories +
            Number(hasMinimum) +
            Number(hasMaximum) +
            Number(inStockFilter.checked) +
            Number(Boolean(activeSearchTerm));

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

        const canShowLess = products.length > PAGE_SIZE && shownProducts.length >= products.length;
        loadMoreButton.classList.toggle("hidden", products.length <= PAGE_SIZE);
        loadMoreButton.textContent = canShowLess ? "Show Less" : "Load More";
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

    document.getElementById("shop-filter-open").addEventListener("click", openFilterSidebar);
    document.getElementById("shop-filter-close").addEventListener("click", closeFilterSidebar);
    filterOverlay.addEventListener("click", closeFilterSidebar);

    document.getElementById("shop-filter-apply").addEventListener("click", () => {
        const minValue = minimumPriceInput.value;
        const maxValue = maximumPriceInput.value;
        const minimum = minValue === "" ? null : Number(minValue);
        const maximum = maxValue === "" ? null : Number(maxValue);

        if (
            (minimum !== null && (!Number.isFinite(minimum) || minimum < 0)) ||
            (maximum !== null && (!Number.isFinite(maximum) || maximum < 0 || maximum > priceBounds.maximum)) ||
            (minimum !== null && maximum !== null && minimum > maximum)
        ) {
            window.showToast("Enter a valid price range.", "error");
            return;
        }

        visibleProducts = PAGE_SIZE;
        updateFilterCount();
        renderProducts();
        closeFilterSidebar();
    });

    searchForm.addEventListener("submit", (event) => {
        event.preventDefault();
        activeSearchTerm = searchInput.value.trim();
        visibleProducts = PAGE_SIZE;
        updateFilterCount();
        renderProducts();
        closeFilterSidebar();
    });

    [minimumPriceRange, maximumPriceRange].forEach((range) => {
        range.addEventListener("input", () => syncPriceRanges(range.id));
    });
    [minimumPriceInput, maximumPriceInput].forEach((input) => {
        input.addEventListener("input", () => syncPriceRanges(input.id));
    });

    document.getElementById("shop-filter-clear").addEventListener("click", () => {
        document.querySelectorAll('input[name="shop-category"]').forEach((checkbox) => {
            checkbox.checked = false;
        });
        searchInput.value = "";
        activeSearchTerm = "";
        minimumPriceInput.value = String(priceBounds.minimum);
        maximumPriceInput.value = String(priceBounds.maximum);
        minimumPriceRange.value = String(priceBounds.minimum);
        maximumPriceRange.value = String(priceBounds.maximum);
        inStockFilter.checked = false;
        visibleProducts = PAGE_SIZE;
        updateFilterCount();
        renderProducts();
    });

    sortSelect.addEventListener("change", () => {
        visibleProducts = PAGE_SIZE;
        renderProducts();
    });

    loadMoreButton.addEventListener("click", () => {
        if (loadMoreButton.textContent === "Show Less") {
            visibleProducts = PAGE_SIZE;
        } else {
            visibleProducts += PAGE_SIZE;
        }
        renderProducts();
    });

    document.addEventListener("keydown", (event) => {
        if (event.key === "Escape") {
            closeFilterSidebar();
        }
    });

    async function initializeShop() {
        status.textContent = "Loading products...";
        status.classList.remove("hidden");

        try {
            allProducts = await fetchAllProducts();
            buildCategoryFilters();
            if (initialCategory) {
                const categoryCheckbox = [...document.querySelectorAll('input[name="shop-category"]')]
                    .find((checkbox) => checkbox.value.toLocaleLowerCase() === initialCategory);
                if (categoryCheckbox) categoryCheckbox.checked = true;
            }
            setupPriceRange();
            updateFilterCount();
            renderProducts();
        } catch (error) {
            console.error("Could not initialize shop:", error);
            productsContainer.replaceChildren();
            resultCount.textContent = "Products could not be loaded.";
            status.textContent = error.message || "Unable to load products. Please try again.";
            status.classList.remove("hidden");
            loadMoreButton.classList.add("hidden");
        }

    }

    initializeShop();
})();
