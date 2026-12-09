
const API_URL = "http://127.0.0.1:3000/api/v1/products/search";

const searchBtn = document.getElementById("desktop-search-btn");
const searchBox = document.getElementById("desktop-search-box");
const searchInput = document.getElementById("desktop-search-input");
const closeBtn = document.getElementById("desktop-search-close");
const desktopSearchResults = document.getElementById("search-results");

const desktopSearchArea = document.getElementById("desktop-search-area");

const mobileSearchInput = document.getElementById("mobile-search-input");
const mobileSearchBtn = document.getElementById("mobile-search-btn");
const mobileSearchResults = document.getElementById("mobile-search-results");

let desktopTimer;
let mobileTimer;

let desktopController;
let mobileController;


//CLose and open search box
searchBtn?.addEventListener("click", () => {

    // Open search box with animation
    searchBox.classList.remove("opacity-0", "invisible", "scale-95", "pointer-events-none");
    searchBox.classList.add("opacity-100", "visible", "scale-100", "pointer-events-auto");
    
    // Hide search button
    searchBtn.classList.add("hidden");

    searchInput.focus();

});


const closeDesktopSearch = () => {

    searchBox.classList.remove("opacity-100", "visible", "scale-100", "pointer-events-auto");
    searchBox.classList.add("opacity-0", "invisible", "scale-95", "pointer-events-none");
    searchBtn.classList.remove("hidden");

    searchInput.value = "";

    desktopSearchResults.classList.add("hidden");
    desktopSearchResults.innerHTML = "";

    clearTimeout(desktopTimer);

    // Cancel previous API request
    desktopController?.abort();

};


// Close button click
closeBtn?.addEventListener("click", closeDesktopSearch);

//EventListeners
document.addEventListener("keydown", (event) => {

    if (event.key === "Escape") {

        if (!searchBox.classList.contains("opacity-0")) {
            closeDesktopSearch();
        }

        // Close mobile search results
        mobileSearchResults?.classList.add("hidden");

    }

});

document.addEventListener("click", (event) => {

    // Desktop outside click
    if (
        desktopSearchArea &&
        !desktopSearchArea.contains(event.target) &&
        !searchBox.classList.contains("opacity-0")
    ) {

        closeDesktopSearch();

    }

    // Mobile outside click
    const clickedMobileSearch =
        mobileSearchInput?.contains(event.target) ||
        mobileSearchBtn?.contains(event.target) ||
        mobileSearchResults?.contains(event.target);

    if (!clickedMobileSearch) {

        mobileSearchResults?.classList.add("hidden");

    }

});


//Dekstop search input

searchInput?.addEventListener("input", () => {

    clearTimeout(desktopTimer);

    const keyword = searchInput.value.trim();

    // Empty input
    if (!keyword) {

        desktopSearchResults.classList.add("hidden");
        desktopSearchResults.innerHTML = "";

        desktopController?.abort();

        return;

    }

    // Debounce: wait 400ms
    desktopTimer = setTimeout(() => {

        searchProducts(keyword, desktopSearchResults, "desktop");

    }, 400);

});


//Mobile search input
mobileSearchInput?.addEventListener("input", () => {

    clearTimeout(mobileTimer);

    const keyword = mobileSearchInput.value.trim();

    if (!keyword) {

        mobileSearchResults.classList.add("hidden");
        mobileSearchResults.innerHTML = "";

        mobileController?.abort();

        return;

    }

    mobileTimer = setTimeout(() => {

        searchProducts(keyword, mobileSearchResults, "mobile");

    }, 400);

});


//Search API Results
const searchProducts = async (keyword, resultsContainer, device) => {

    // Cancel previous request for this search box
    if (device === "desktop") {

        desktopController?.abort();
        desktopController = new AbortController();

    } else {

        mobileController?.abort();
        mobileController = new AbortController();

    }

    const controller =
        device === "desktop" ? desktopController : mobileController;

    try {

        const url = `${API_URL}?q=${encodeURIComponent(keyword)}`;

        const response = await fetch(url, {
            signal: controller.signal
        });

        if (!response.ok) {
            throw new Error(`HTTP Error: ${response.status}`);
        }

        const result = await response.json();

        // Your backend returns products inside data.data
        displaySearchResults(result.data, resultsContainer);

    } catch (error) {

        if (error.name === "AbortError") {
            return;
        }

        console.error("Search error:", error);

        resultsContainer.innerHTML = "";

        const message = document.createElement("p");
        message.className = "p-3 text-red-500 text-sm";
        message.textContent = "Search failed. Please try again.";

        resultsContainer.appendChild(message);
        resultsContainer.classList.remove("hidden");

    }

};


//Display search results in the dropdown

const displaySearchResults = (products, resultsContainer) => {

    resultsContainer.innerHTML = "";

    // No products found
    if (!Array.isArray(products) || products.length === 0) {

        const message = document.createElement("p");

        message.className = "p-3 text-gray-500 text-sm";
        message.textContent = "No products found.";

        resultsContainer.appendChild(message);

        resultsContainer.classList.remove("hidden");

        return;

    }

    // Show maximum 6 products
    products.slice(0, 6).forEach((product) => {

        const item = document.createElement("a");

        item.href = `product-details.html?id=${encodeURIComponent(product._id)}`;

        item.className =
            "flex items-center gap-3 p-3 hover:bg-gray-100 border-b border-gray-100 cursor-pointer";

        // Product image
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

        resultsContainer.appendChild(item);

    });

    resultsContainer.classList.remove("hidden");

};
