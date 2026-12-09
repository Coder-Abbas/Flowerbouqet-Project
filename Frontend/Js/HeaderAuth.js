(() => {
    const loginLink = document.getElementById("header-login-link");
    const userMenu = document.getElementById("header-user-menu");

    const userNameElement = document.getElementById("header-user-name");
    const dropdownButton = document.getElementById("user-dropdown-btn");
    const dropdown = document.getElementById("user-dropdown");
    const dropdownArrow = document.getElementById("user-dropdown-arrow");

    // If this page does not contain the header, stop.
    if (!loginLink || !userMenu) return;

    // Check login status
    function updateHeader() {
        const token = localStorage.getItem("token");
        const storedUser = localStorage.getItem("user");

        let user = null;

        try {
            user = storedUser ? JSON.parse(storedUser) : null;
        } catch (error) {
            console.error("Invalid user data in localStorage:", error);
        }

        if (token || user) {
            // User is logged in
            loginLink.classList.add("hidden");
            userMenu.classList.remove("hidden");

            // Support common user response structures
            const name =
                user?.name ||
                user?.fullName ||
                user?.data?.name ||
                "My Account";

            userNameElement.textContent = name;

        } else {
            // User is logged out
            loginLink.classList.remove("hidden");
            userMenu.classList.add("hidden");

            dropdown.classList.add("hidden");
            dropdownButton.setAttribute("aria-expanded", "false");
            dropdownArrow.classList.remove("rotate-180");
        }
    }

    document.addEventListener("auth:logged-out", updateHeader);

    // Open / close dropdown
    dropdownButton.addEventListener("click", (event) => {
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
            dropdownButton.setAttribute("aria-expanded", "false");
            dropdownArrow.classList.remove("rotate-180");
        }
    });

    // Close dropdown with Escape key
    document.addEventListener("keydown", (event) => {
        if (event.key === "Escape") {
            dropdown.classList.add("hidden");
            dropdownButton.setAttribute("aria-expanded", "false");
            dropdownArrow.classList.remove("rotate-180");
        }
    });

    // Run when page loads
    updateHeader();

})();
