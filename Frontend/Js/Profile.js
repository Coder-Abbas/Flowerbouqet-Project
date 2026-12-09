(() => {
    const PROFILE_URL = "http://localhost:3000/api/v1/auth/me";
    const status = document.getElementById("profile-status");
    const profileCard = document.getElementById("profile-card");
    const retryButton = document.getElementById("profile-retry");

    if (!status || !profileCard || !retryButton) return;

    function formatMemberSince(value) {
        const date = new Date(value);
        return Number.isNaN(date.getTime())
            ? "Not available"
            : new Intl.DateTimeFormat(undefined, {
                year: "numeric",
                month: "long",
                day: "numeric",
            }).format(date);
    }

    function showError(message, needsLogin = false) {
        status.replaceChildren(document.createTextNode(message));
        status.className =
            "rounded-lg border border-red-200 bg-red-50 px-5 py-4 text-sm text-red-800";
        status.setAttribute("role", "alert");
        status.classList.remove("hidden");
        profileCard.classList.add("hidden");
        retryButton.classList.remove("hidden");

        if (needsLogin) {
            const loginLink = document.createElement("a");
            loginLink.href = "/login.html";
            loginLink.className = "ml-1 font-semibold underline";
            loginLink.textContent = "Log in";
            status.append(loginLink, " to view your account.");
        }
    }

    async function loadProfile() {
        status.textContent = "Loading your profile...";
        status.className =
            "rounded-lg border border-gray-200 bg-white px-5 py-4 text-sm text-gray-600";
        status.setAttribute("role", "status");
        status.classList.remove("hidden");
        profileCard.classList.add("hidden");
        retryButton.classList.add("hidden");

        try {
            const response = await fetch(PROFILE_URL, { credentials: "include" });
            const result = await response.json();

            if (response.status === 401) {
                showError("You need to be signed in to view your profile.", true);
                return;
            }
            if (!response.ok || result.success === false || !result.data) {
                throw new Error(result.message || "Unable to load your profile.");
            }

            const user = result.data;
            const name = typeof user.name === "string" && user.name.trim()
                ? user.name.trim()
                : "Name not provided";
            const role = typeof user.Role === "string" && user.Role.trim()
                ? user.Role.trim()
                : "User";

            document.getElementById("profile-name").textContent = name;
            document.getElementById("profile-avatar").textContent =
                name === "Name not provided" ? "?" : name.charAt(0).toLocaleUpperCase();
            document.getElementById("profile-full-name").textContent = name;
            document.getElementById("profile-email").textContent =
                typeof user.email === "string" && user.email.trim()
                    ? user.email.trim()
                    : "Email not provided";
            document.getElementById("profile-role").textContent = role;
            document.getElementById("profile-created-at").textContent =
                formatMemberSince(user.createdAt);

            status.classList.add("hidden");
            profileCard.classList.remove("hidden");
        } catch (error) {
            console.error("Could not load profile:", error);
            showError(error.message || "Unable to load your profile. Please try again.");
        }
    }

    retryButton.addEventListener("click", loadProfile);
    loadProfile();
})();
