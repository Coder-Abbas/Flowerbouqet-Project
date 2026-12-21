(() => {
    const API_URL = "http://localhost:3000/api/v1/products/home-sections";
    const PRODUCT_PAGE_URL = "http://localhost:3000/product";
    const WHATSAPP_NUMBER = "923XXXXXXXXX";
    const template = document.getElementById("product-card-template");

    const sections = [
        { id: "best-selling", key: "bestSelling", label: "best sellers" },
        { id: "cake", key: "cakes", label: "cakes" },
        { id: "flower-bouquet", key: "flowerBouquets", label: "flower bouquets", grid: true },
    ];

    function formatPrice(price) {
        return `Rs ${Number(price).toLocaleString("en-PK")}`;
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

    function createCard(product, isGrid = false) {
        const card = template.content.firstElementChild.cloneNode(true);
        const image = card.querySelector("[data-product-image]");
        const fallback = card.querySelector("[data-image-fallback]");
        const name = product.name || "Unnamed product";
        const price = Number(product.price);
        const discountPercentage = Number(product.discountPercentage || 0);
        const hasDiscount = discountPercentage > 0 && discountPercentage <= 100;
        const hasLegacySale =
            product.oldPrice !== null &&
            product.oldPrice !== undefined &&
            Number(product.oldPrice) > price;

        if (isGrid) {
            card.classList.remove(
                "shrink-0",
                "basis-full",
                "sm:basis-[calc(25%_-_1.125rem)]"
            );
        } else {
            card.classList.add(
                "shrink-0",
                "basis-full",
                "sm:basis-[calc(25%_-_1.125rem)]"
            );
        }

        card.querySelector("[data-product-name]").textContent = name;
        const productUrl = getProductPageUrl(product);
        card.querySelector("[data-product-image-link]").href = productUrl;
        card.querySelector("[data-product-title-link]").href = productUrl;
        card.querySelector("[data-product-price]").textContent = formatPrice(price);
        const addButton = card.querySelector("[data-add-to-cart]");
        addButton.dataset.productId = product._id;
        if (Number(product.stock) < 1) {
            addButton.disabled = true;
            addButton.textContent = "Out of Stock";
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
            image.hidden = true;
            fallback.classList.remove("hidden");
            fallback.classList.add("flex");
        }

        if (hasDiscount || hasLegacySale) {
            card.querySelector("[data-old-price]").textContent =
                formatPrice(product.oldPrice ?? price);
            card.querySelector("[data-old-price]").hidden = false;
            card.querySelector("[data-sale-badge]").textContent = hasDiscount ? `${discountPercentage}% OFF` : "Sale!";
            card.querySelector("[data-sale-badge]").hidden = false;
        }

        const message = `Hello! I want to order ${name}. Price: ${formatPrice(price)}`;
        card.querySelector("[data-whatsapp-order]").href =
            `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;

        return card;
    }

    function showMessage(id, message) {
        const status = document.getElementById(`${id}-status`);
        if (!status) return;

        status.textContent = message;
        status.classList.remove("hidden");
    }

    function setupCarousel(section, products) {
        const { id, label } = section;
        const track = document.getElementById(`${id}-track`);
        const status = document.getElementById(`${id}-status`);
        const previous = document.getElementById(`${id}-previous`);
        const next = document.getElementById(`${id}-next`);

        if (!track || !status || !previous || !next) return;

        if (!Array.isArray(products) || products.length === 0) {
            status.textContent = `No ${label} available.`;
            previous.disabled = true;
            next.disabled = true;
            return;
        }

        track.replaceChildren(...products.map((product) => createCard(product)));
        status.textContent = "";
        status.classList.add("hidden");

        let moving = false;

        function move(direction) {
            if (moving || products.length < 2) return;

            const first = track.firstElementChild;
            const last = track.lastElementChild;
            const gap = Number.parseFloat(getComputedStyle(track).columnGap) || 0;
            const distance = first.getBoundingClientRect().width + gap;
            const motion = ["transition-transform", "duration-500", "ease-in-out"];

            moving = true;
            previous.disabled = true;
            next.disabled = true;

            if (direction === "previous") {
                motion.forEach((className) => track.classList.remove(className));
                track.prepend(last.cloneNode(true));
                track.style.transform = `translateX(-${distance}px)`;
                track.offsetWidth;
            } else {
                track.append(first.cloneNode(true));
                track.offsetWidth;
            }

            function finish(event) {
                if (event && (event.target !== track || event.propertyName !== "transform")) {
                    return;
                }

                track.removeEventListener("transitionend", finish);
                clearTimeout(fallbackTimer);

                if (direction === "next") track.firstElementChild.remove();
                else track.lastElementChild.remove();

                motion.forEach((className) => track.classList.remove(className));
                track.style.transform = "translateX(0)";
                moving = false;
                previous.disabled = false;
                next.disabled = false;
            }

            track.addEventListener("transitionend", finish);
            const fallbackTimer = setTimeout(() => finish(), 600);

            motion.forEach((className) => track.classList.add(className));
            track.style.transform =
                direction === "next" ? `translateX(-${distance}px)` : "translateX(0)";
        }

        previous.disabled = products.length < 2;
        next.disabled = products.length < 2;
        previous.addEventListener("click", () => move("previous"));
        next.addEventListener("click", () => move("next"));

        if (products.length > 1) {
            setInterval(() => move("next"), 2000);
        }
    }

    function setupGrid(section, products) {
        const container = document.getElementById(`${section.id}-products`);
        const status = document.getElementById(`${section.id}-status`);
        if (!container || !status) return;

        if (!Array.isArray(products) || products.length === 0) {
            status.textContent = `No ${section.label} available.`;
            return;
        }

        container.replaceChildren(...products.map((product) => createCard(product, true)));
        status.textContent = "";
        status.classList.add("hidden");
    }

    // get the data from backend
    async function loadSections() {
        try {
            const response = await fetch(API_URL);
            const result = await response.json();

            if (!response.ok || result.success === false) {
                throw new Error(result.message || "Unable to load home products.");
            }

            sections.forEach((section) => {
                const products = result.data?.[section.key];
                if (section.grid) {
                    setupGrid(section, products);
                } else {
                    setupCarousel(section, products);
                }
            });
        } catch (error) {
            console.error("Could not load home products:", error);
            sections.forEach(({ id }) => {
                showMessage(id, error.message || "Unable to load products.");
            });
        }
    }

    if (template) {
        sections.forEach(({ id, label }) => {
            showMessage(id, `Loading ${label}...`);
        });
        loadSections();
    }
})();
