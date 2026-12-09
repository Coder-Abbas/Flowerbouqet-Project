const menuBtn = document.getElementById("menu-btn");
const closeMenu = document.getElementById("close-menu");

const mobileSidebar = document.getElementById("mobile-sidebar");
const menuOverlay = document.getElementById("menu-overlay");

function openMenu() {
    mobileSidebar.classList.remove("-translate-x-full");
    menuOverlay.classList.remove("hidden");
    menuBtn.setAttribute("aria-expanded", "true");
}

function closeMobileMenu() {
    mobileSidebar.classList.add("-translate-x-full");
    menuOverlay.classList.add("hidden");
    menuBtn.setAttribute("aria-expanded", "false");
}

menuBtn.addEventListener("click", openMenu);
closeMenu.addEventListener("click", closeMobileMenu);
menuOverlay.addEventListener("click", closeMobileMenu);
mobileSidebar.addEventListener("click", (event) => {
    if (event.target.closest("a")) closeMobileMenu();
});
document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") closeMobileMenu();
});

