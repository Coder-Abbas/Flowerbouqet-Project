
// ========================================
// 1. API URL
// ========================================

const API_URL = "http://localhost:3000/api/v1/products/search";


// ========================================
// 2. GET HTML ELEMENTS
// ========================================

const searchArea = document.getElementById("desktop-search-area");

const searchBtn = document.getElementById("desktop-search-btn");

const searchBox = document.getElementById("desktop-search-box");

const searchInput = document.getElementById("desktop-search-input");

const closeBtn = document.getElementById("desktop-search-close");

const searchResults = document.getElementById("search-results");


// ========================================
// 3. VARIABLES
// ========================================

let searchTimer = null;

let searchController = null;


// ========================================
// 4. OPEN SEARCH
// ========================================

const openSearch = () => {

    // Hide search icon
    searchBtn.classList.add("hidden");

    // Expand input
    searchBox.classList.remove("w-0", "opacity-0", "invisible");

    searchBox.classList.add("w-[320px]", "opacity-100", "visible");

    // Update accessibility
    searchBtn.setAttribute("aria-expanded", "true");

    // Focus input
    setTimeout(() => {
        searchInput.focus();
    }, 100);

};


// Search icon click
searchBtn.addEventListener("click", openSearch);


// ========================================
// 5. CLOSE SEARCH
// ========================================

const closeSearch = () => {

    // Hide input
    searchBox.classList.remove(
        "w-[320px]",
        "opacity-100",
        "visible"
    );

    searchBox.classList.add(
        "w-0",
        "opacity-0",
        "invisible"
    );

    // Show search icon
    searchBtn.classList.remove("hidden");

    searchBtn.setAttribute("aria-expanded", "false");

    // Clear input
    searchInput.value = "";

    // Hide results
    searchResults.innerHTML = "";
    searchResults.classList.add("hidden");

    // Clear pending search
    clearTimeout(searchTimer);

    // Cancel previous request
    searchController?.abort();

};


// Close button click
closeBtn.addEventListener("click", closeSearch);


// ========================================
// 6. ESCAPE KEY EVENT
// ========================================

document.addEventListener("keydown", (event) => {

    if (event.key === "Escape" && searchBtn.classList.contains("hidden")) {

        closeSearch();

    }

});


// ========================================
// 7. CLICK OUTSIDE EVENT
// ========================================

document.addEventListener("click", (event) => {

    const isSearchOpen = searchBtn.classList.contains("hidden");

    // Check if clicked outside search area
    if (
        isSearchOpen &&
        !searchArea.contains(event.target)
    ) {

        closeSearch();

    }

});


// ========================================
// 8. SEARCH INPUT EVENT
// ========================================

searchInput.addEventListener("input", () => {

    clearTimeout(searchTimer);

    const keyword = searchInput.value.trim();

    // Empty input
    if (!keyword) {

        searchResults.innerHTML = "";

        searchResults.classList.add("hidden");

        searchController?.abort();

        return;

    }

    // Debounce: wait 400ms
    searchTimer = setTimeout(() => {

        searchProducts(keyword);

    }, 400);

});


// ========================================
// 9. FETCH PRODUCTS FROM BACKEND
// ========================================

const searchProducts = async (keyword) => {

    // Cancel previous request
    searchController?.abort();

    // Create new controller
    const controller = new AbortController();

    searchController = controller;

    try {

        // Create API URL
        const url = `${API_URL}?q=${encodeURIComponent(keyword)}`;

        // Call backend API
        const response = await fetch(url, {
            method: "GET",
            signal: controller.signal
        });

        if (!response.ok) {
            throw new Error(`HTTP Error: ${response.status}`);
        }

        // Convert response to JSON
        const result = await response.json();

        // Ignore outdated response
        if (controller !== searchController) return;

        console.log("Search results:", result);

        // Display products
        displaySearchResults(result.data);

    } catch (error) {

        if (error.name === "AbortError") return;

        console.error("Search API Error:", error);

        searchResults.innerHTML = "";

        const message = document.createElement("div");

        message.className = "p-4 text-sm text-red-500";

        message.textContent = "Unable to search products. Try again.";

        searchResults.appendChild(message);

        searchResults.classList.remove("hidden");

    }

};


// ========================================
// 10. DISPLAY SEARCH RESULTS
// ========================================

const displaySearchResults = (products) => {

    searchResults.innerHTML = "";

    // No products
    if (!Array.isArray(products) || products.length === 0) {

        const message = document.createElement("div");

        message.className = "p-4 text-sm text-gray-500";

        message.textContent = "No products found.";

        searchResults.appendChild(message);

        searchResults.classList.remove("hidden");

        return;

    }

    // Show maximum 6 products
    products.slice(0, 6).forEach((product) => {

        const item = document.createElement("a");

        const slug = (product.name || "product")
            .normalize("NFKD")
            .replace(/[\u0300-\u036f]/g, "")
            .toLocaleLowerCase()
            .replace(/[^a-z0-9]+/g, "-")
            .replace(/^-|-$/g, "");
        item.href =
            `http://localhost:3000/product/${encodeURIComponent(slug)}` +
            `?id=${encodeURIComponent(product._id)}`;

        item.className =
            "flex items-center gap-3 p-3 border-b border-gray-100 hover:bg-gray-50 transition";

        // Image
        const image = document.createElement("img");

        image.src = product.image || "";

        image.alt = product.name || "Product";

        image.className = "w-12 h-12 object-cover rounded";

        // Product information
        const info = document.createElement("div");

        const name = document.createElement("h4");

        name.className = "text-sm font-semibold text-gray-800";

        name.textContent = product.name || "Unnamed product";

        const price = document.createElement("p");

        price.className = "text-sm text-green-700";

        price.textContent = `Rs. ${product.price ?? "N/A"}`;

        info.appendChild(name);

        info.appendChild(price);

        item.appendChild(image);

        item.appendChild(info);

        searchResults.appendChild(item);

    });

    searchResults.classList.remove("hidden");

};
