(() => {
    const API_BASE = "http://localhost:3000/api/v1";
    const PRODUCT_PAGE_URL = "http://localhost:3000/product";
    const WHATSAPP_NUMBER = "923000000000";

    const productImage = document.getElementById("product-image");
    const imageFallback = document.getElementById("product-image-fallback");
    const addToCartButton = document.getElementById("product-add-to-cart");
    const quantityOutput = document.getElementById("product-quantity");
    const bestSellingStatus = document.getElementById("best-selling-status");
    const bestSellingContainer = document.getElementById("best-selling-products");

    function formatPrice(price) {
        return `Rs. ${Number(price || 0).toLocaleString("en-PK")}`;
    }

    function createProductUrl(product) {
        const slug = (product.name || "product")
            .normalize("NFKD")
            .replace(/[\u0300-\u036f]/g, "")
            .toLocaleLowerCase()
            .replace(/[^a-z0-9]+/g, "-")
            .replace(/^-|-$/g, "");
        return `${PRODUCT_PAGE_URL}/${encodeURIComponent(slug)}?id=${encodeURIComponent(product._id)}`;
    }

    async function fetchJson(url) {
        const response = await fetch(url);
        const result = await response.json();
        if (!response.ok || result.success === false) {
            throw new Error(result.message || "Unable to load product information.");
        }
        return result;
    }

    function showProduct(product) {
        const name = product.name || "Product";
        const price = Number(product.price) || 0;
        const stock = Number(product.stock) || 0;
        const category =
            typeof product.category === "string"
                ? product.category
                : product.category?.name || "Product";
        const description = product.description || "Contact us for more information about this product.";

        document.title = `${name} | Flower Bouquet Shop`;
        document.getElementById("product-breadcrumb").textContent = name;
        document.getElementById("product-category").textContent = category;
        document.getElementById("product-name").textContent = name;
        document.getElementById("product-price").textContent = formatPrice(price);
        document.getElementById("product-description").textContent = description;
        document.getElementById("product-about-title").textContent = `${name} Delivery in Islamabad and Rawalpindi`;
        document.getElementById("product-about-description").textContent = description;

        productImage.alt = name;
        if (product.image) {
            productImage.src = product.image;
            productImage.addEventListener("error", () => {
                productImage.classList.add("hidden");
                imageFallback.classList.remove("hidden");
                imageFallback.classList.add("flex");
            }, { once: true });
        } else {
            productImage.classList.add("hidden");
            imageFallback.classList.remove("hidden");
            imageFallback.classList.add("flex");
        }

        const discountPercentage = Number(product.discountPercentage || 0);
        const hasDiscount = discountPercentage > 0 && discountPercentage <= 100;
        const hasLegacySale = Number(product.oldPrice) > price;

        if (hasDiscount || hasLegacySale) {
            document.getElementById("product-old-price").textContent = formatPrice(product.oldPrice ?? price);
            document.getElementById("product-old-price").hidden = false;
            document.getElementById("product-sale-badge").textContent = hasDiscount ? `${discountPercentage}% OFF` : "Sale!";
            document.getElementById("product-sale-badge").hidden = false;
        }

        addToCartButton.dataset.productId = product._id;
        addToCartButton.dataset.stock = String(stock);
        addToCartButton.dataset.quantity = "1";
        addToCartButton.disabled = stock < 1;
        addToCartButton.textContent = stock < 1 ? "Out of Stock" : "Add To Cart";
        document.getElementById("quantity-decrease").disabled = true;
        document.getElementById("quantity-increase").disabled = stock < 2;
        document.getElementById("quantity-increase").classList.toggle("opacity-40", stock < 2);

        const orderMessage = `Hello! I want to order ${name}. Price: ${formatPrice(price)}`;
        document.getElementById("product-whatsapp-order").href =
            `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(orderMessage)}`;
    }

    function updateQuantity(change) {
        const stock = Number(addToCartButton.dataset.stock) || 0;
        const current = Number(quantityOutput.value || quantityOutput.textContent) || 1;
        const quantity = Math.min(stock, Math.max(1, current + change));
        quantityOutput.value = String(quantity);
        quantityOutput.textContent = String(quantity);
        addToCartButton.dataset.quantity = String(quantity);
        document.getElementById("quantity-decrease").disabled = quantity <= 1;
        document.getElementById("quantity-increase").disabled = quantity >= stock;
        document.getElementById("quantity-increase").classList.toggle("opacity-40", quantity >= stock);
    }

    function renderBestSelling(products, currentProductId) {
        const template = document.getElementById("product-card-template");
        const picks = products
            .filter((product) => product._id !== currentProductId)
            .slice(0, 4);

        if (picks.length === 0) {
            bestSellingStatus.textContent = "No best-selling products are available right now.";
            return;
        }

        const cards = picks.map((product) => {
            const card = template.content.firstElementChild.cloneNode(true);
            const image = card.querySelector("[data-product-image]");
            const price = Number(product.price) || 0;
            const productUrl = createProductUrl(product);

            card.querySelectorAll("[data-product-link]").forEach((link) => {
                link.href = productUrl;
            });
            card.querySelector("[data-product-image-link]").href = productUrl;
            card.querySelector("[data-product-title-link]").href = productUrl;
            card.querySelector("[data-product-name]").textContent = product.name || "Product";
            card.querySelector("[data-product-price]").textContent = formatPrice(price);
            const addButton = card.querySelector("[data-add-to-cart]");
            addButton.dataset.productId = product._id;
            addButton.dataset.stock = String(product.stock || 0);

            image.alt = product.name || "Product";
            const fallback = card.querySelector("[data-image-fallback]");
            if (product.image) {
                image.src = product.image;
                image.addEventListener("error", () => {
                    image.classList.add("hidden");
                    fallback.classList.remove("hidden");
                    fallback.classList.add("flex");
                }, { once: true });
            } else {
                image.classList.add("hidden");
                fallback.classList.remove("hidden");
                fallback.classList.add("flex");
            }

            const discountPercentage = Number(product.discountPercentage || 0);
            const hasDiscount = discountPercentage > 0 && discountPercentage <= 100;
            const hasLegacySale = Number(product.oldPrice) > price;

            if (hasDiscount || hasLegacySale) {
                card.querySelector("[data-old-price]").textContent = formatPrice(product.oldPrice ?? price);
                card.querySelector("[data-old-price]").hidden = false;
                card.querySelector("[data-sale-badge]").textContent = hasDiscount ? `${discountPercentage}% OFF` : "Sale!";
                card.querySelector("[data-sale-badge]").hidden = false;
            }

            if (Number(product.stock) < 1) {
                addButton.disabled = true;
                addButton.textContent = "Out of Stock";
            }
            const orderMessage = `Hello! I want to order ${product.name || "Product"}. Price: ${formatPrice(price)}`;
            card.querySelector("[data-whatsapp-order]").href =
                `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(orderMessage)}`;
            return card;
        });

        bestSellingContainer.replaceChildren(...cards);
        bestSellingStatus.classList.add("hidden");
    }

    async function initialize() {
        const url = new URL(window.location.href);
        const productId = url.searchParams.get("id");
        const slug = decodeURIComponent(url.pathname.split("/").filter(Boolean).pop() || "");
        const productUrl = productId
            ? `${API_BASE}/products/product/${encodeURIComponent(productId)}`
            : `${API_BASE}/products/slug/${encodeURIComponent(slug)}`;

        try {
            const productResult = await fetchJson(productUrl);
            const product = productResult.data;
            if (!product) throw new Error("Product details were not returned.");

            showProduct(product);
            try {
                const sectionsResult = await fetchJson(`${API_BASE}/products/home-sections`);
                renderBestSelling(sectionsResult.data?.bestSelling || [], product._id);
            } catch (error) {
                console.error("Could not load best-selling products:", error);
                bestSellingStatus.textContent = error.message || "Unable to load best-selling products.";
            }
        } catch (error) {
            console.error("Could not load product details:", error);
            document.getElementById("product-name").textContent = "Product unavailable";
            document.getElementById("product-description").textContent =
                error.message || "Unable to load this product. Please try again.";
            document.getElementById("product-breadcrumb").textContent = "Product unavailable";
            bestSellingStatus.textContent = "Unable to load best-selling products.";
            addToCartButton.disabled = true;
        }
    }

    document.getElementById("quantity-decrease").addEventListener("click", () => updateQuantity(-1));
    document.getElementById("quantity-increase").addEventListener("click", () => updateQuantity(1));

    initialize();
})();
