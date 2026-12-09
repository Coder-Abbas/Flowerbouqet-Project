// Logout
(() => {
  const logoutButton = document.getElementById("header-logout-btn");

  if (!logoutButton) return;

  logoutButton.addEventListener("click", async () => {
    logoutButton.disabled = true;

    try {
      const response = await fetch(
        "http://localhost:3000/api/v1/auth/logout",
        {
          method: "POST",
          credentials: "include",
        }
      );

      if (!response.ok) {
        throw new Error(`Logout failed with status ${response.status}`);
      }
    } catch (error) {
      console.error("Could not complete server logout:", error);
    } finally {
      localStorage.removeItem("token");
      localStorage.removeItem("user");
      document.dispatchEvent(new Event("auth:logged-out"));
    }
  });
})();

// Login 
(() => {
  const API_URL = "http://localhost:3000/api/v1/auth/login";

  const loginForm = document.getElementById("login-form");
  const emailInput = document.getElementById("login-username");
  const passwordInput = document.getElementById("login-password");

  const togglePassword = document.getElementById("toggle-password");

  const loginButton = document.getElementById("login-button");
  const buttonText = document.getElementById("login-button-text");


  const errorMessage = document.getElementById("login-error");

  const toast = document.getElementById("toast");
  const toastMessage = document.getElementById("toast-message");

  if (!loginForm) return;

  // Show / hide password
  togglePassword.addEventListener("click", () => {
    const isPassword = passwordInput.type === "password";

    passwordInput.type = isPassword ? "text" : "password";

    togglePassword.setAttribute(
      "aria-label",
      isPassword ? "Hide password" : "Show password"
    );

    togglePassword.querySelector("i").className = isPassword
      ? "fa-solid fa-eye-slash"
      : "fa-solid fa-eye";
  });

  // Show error message
  function showError(message) {
    errorMessage.textContent = message;
    errorMessage.classList.remove("hidden");
  }

  // Hide error message
  function hideError() {
    errorMessage.textContent = "";
    errorMessage.classList.add("hidden");
  }

  // Loading state
  function setLoading(isLoading) {
    loginButton.disabled = isLoading;

    buttonText.textContent = isLoading
      ? "Logging In..."
      : "Log In";

    // loader.classList.toggle("hidden", !isLoading);
  }

  // Toast notification
  function showToast(message) {
    toastMessage.textContent = message;

    toast.classList.remove(
      "translate-x-[120%]",
      "opacity-0"
    );

    toast.classList.add(
      "translate-x-0",
      "opacity-100"
    );
  }

  // Login form submission
  loginForm.addEventListener("submit", async (event) => {
    event.preventDefault();

    hideError();

    // Get input values
    const email = emailInput.value.trim();
    const password = passwordInput.value;

    // Validate before showing loader
    if (!email || !password) {
      showError("Please enter your email and password.");
      return;
    }

    if (!emailInput.checkValidity()) {
      showError("Please enter a valid email address.");
      emailInput.focus();
      return;
    }

    try {
      // Show loader only after valid submission
      setLoading(true);

      const response = await fetch(API_URL, {
        method: "POST",
        credentials: "include",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          email,
          password,
        }),
      });

      const data = await response.json();

      if (!response.ok || data.success === false) {
        throw new Error(
          data.message || "Invalid email or password."
        );
      }

      // Save authentication token
      const token =
        data.token ||
        data.data?.token ||
        data.accessToken ||
        data.data?.accessToken;

      const user =
        data.user ||
        data.data?.user ||
        data.data;

      if (token) {
        localStorage.setItem("token", token);
      }

      if (user) {
        localStorage.setItem("user", JSON.stringify(user));
      }

      // Show success toast
      showToast("Login successful! Welcome back.");

      // Redirect after showing toast
      setTimeout(() => {
        window.location.href = "index.html";
      }, 1500);

    } catch (error) {
      showError(
        error.message || "Something went wrong. Please try again."
      );

      setLoading(false);
    }
  });
})();


// Register


(() => {
    const registerForm = document.getElementById("register-form");

    if (!registerForm) return;

    const nameInput = document.getElementById("reg-name");
    const emailInput = document.getElementById("reg-email");
    const passwordInput = document.getElementById("reg-password");

    const registerButton = document.getElementById("register-button");
    const togglePassword = document.getElementById("toggle-register-password");

    const toast = document.getElementById("register-toast");
    const toastMessage = document.getElementById("register-toast-message");

    let toastTimer;

    // Show / hide password
    togglePassword.addEventListener("click", () => {
        const isPassword = passwordInput.type === "password";

        passwordInput.type = isPassword ? "text" : "password";

        togglePassword.innerHTML = isPassword
            ? '<i class="fa-solid fa-eye-slash"></i>'
            : '<i class="fa-solid fa-eye"></i>';

        togglePassword.setAttribute(
            "aria-label",
            isPassword ? "Hide password" : "Show password"
        );
    });

    // Toast notification
    function showToast(message, type = "error") {
        clearTimeout(toastTimer);

        toastMessage.textContent = message;

        // Remove previous colors
        toast.classList.remove("bg-[#0f3828]", "bg-red-600");

        // Set toast color
        if (type === "success") {
            toast.classList.add("bg-[#0f3828]");
        } else {
            toast.classList.add("bg-red-600");
        }

        // Show toast
        toast.classList.remove("translate-x-[120%]", "opacity-0");
        toast.classList.add("translate-x-0", "opacity-100");

        // Hide after 3.5 seconds
        toastTimer = setTimeout(() => {
            toast.classList.add("translate-x-[120%]", "opacity-0");
            toast.classList.remove("translate-x-0", "opacity-100");
        }, 3500);
    }

    // Extract message from different backend response formats
    function getBackendMessage(data) {
        if (typeof data === "string") {
            return data;
        }

        if (Array.isArray(data?.message)) {
            return data.message.join(", ");
        }

        if (typeof data?.message === "string" && data.message.trim()) {
            return data.message;
        }

        if (typeof data?.data?.message === "string") {
            return data.data.message;
        }

        if (typeof data?.error === "string") {
            return data.error;
        }

        if (Array.isArray(data?.errors)) {
            return data.errors
                .map(error => error.message || error.msg || String(error))
                .join(", ");
        }

        if (data?.errors && typeof data.errors === "object") {
            return Object.values(data.errors)
                .map(error => error.message || String(error))
                .join(", ");
        }

        return "Something went wrong. Please try again.";
    }

    // Register form submission
    registerForm.addEventListener("submit", async (event) => {
        event.preventDefault();

        const name = nameInput.value.trim();
        const email = emailInput.value.trim();
        const password = passwordInput.value;

        // Frontend validation
        if (!name || !email || !password) {
            showToast("Please fill in all fields.", "error");
            return;
        }

        if (!emailInput.checkValidity()) {
            showToast("Please enter a valid email address.", "error");
            return;
        }

        if (password.length < 8) {
            showToast("Password must contain at least 8 characters.", "error");
            return;
        }

        try {
            registerButton.disabled = true;

            const response = await fetch(
                "http://localhost:3000/api/v1/auth/register",
                {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json"
                    },
                    body: JSON.stringify({
                        name,
                        email,
                        password
                    })
                }
            );

            // Read backend response
            const data = await response.json();

            // Handle backend errors
            if (!response.ok || data.success === false) {
                const message = getBackendMessage(data);
                showToast(message, "error");
                return;
            }

            // Successful registration
            const successMessage =
                getBackendMessage(data) || "Registration successful!";

            showToast(successMessage, "success");

            // Redirect to login
            setTimeout(() => {
                window.location.href = "login.html";
            }, 1800);

        } catch (error) {
            console.error("Registration error:", error);

            showToast(
                "Unable to connect to the server. Please try again.",
                "error"
            );

        } finally {
            registerButton.disabled = false;
        }
    });
})();




