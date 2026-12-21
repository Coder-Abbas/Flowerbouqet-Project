(() => {
    const API_URL = "http://localhost:3000/api/v1/auth/me";
    const loginLink = document.getElementById("header-login-link");
    const userMenu = document.getElementById("header-user-menu");

    const userNameElement = document.getElementById("header-user-name");
    const dropdownButton = document.getElementById("user-dropdown-btn");
    const dropdown = document.getElementById("user-dropdown");
    const dropdownArrow = document.getElementById("user-dropdown-arrow");

    // If this page does not contain the header, stop.
    if (!loginLink || !userMenu) return;

    function updateHeader(user) {
        if (user) {
            loginLink.classList.add("hidden");
            userMenu.classList.remove("hidden");

            userNameElement.textContent = user.name || "My Account";
        } else {
            loginLink.classList.remove("hidden");
            userMenu.classList.add("hidden");

            dropdown.classList.add("hidden");
            dropdownButton?.setAttribute("aria-expanded", "false");
            dropdownArrow.classList.remove("rotate-180");
        }
    }

    async function checkLoginStatus() {
        try {
            const response = await fetch(API_URL, { credentials: "include" });
            if (!response.ok) {
                updateHeader(null); 
                return;
            }

            const result = await response.json();
            updateHeader(result.success ? result.data : null);
        } catch (error) {
            console.error("Could not check login status:", error);
            updateHeader(null);
        }
    }

    document.addEventListener("auth:logged-out", () => updateHeader(null));
    checkLoginStatus();

    // Open / close dropdown
    dropdownButton?.addEventListener("click", (event) => {
        event.stopPropagation();

        const isHidden = dropdown.classList.contains("hidden");

        dropdown.classList.toggle("hidden");

        dropdownButton.setAttribute(
            "aria-expanded",
            String(isHidden)
        );

        dropdownArrow.classList.toggle("rotate-180", isHidden);
    });

    // Close dropdown when clicking outside
    document.addEventListener("click", (event) => {
        if (!userMenu.contains(event.target)) {
            dropdown.classList.add("hidden");
            dropdownButton?.setAttribute("aria-expanded", "false");
            dropdownArrow.classList.remove("rotate-180");
        }
    });

    // Close dropdown with Escape key
    document.addEventListener("keydown", (event) => {
        if (event.key === "Escape") {
            dropdown.classList.add("hidden");
            dropdownButton?.setAttribute("aria-expanded", "false");
            dropdownArrow.classList.remove("rotate-180");
        }
    });
})();
