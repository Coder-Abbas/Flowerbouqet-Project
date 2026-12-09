const menuBtn = document.getElementById("menu-btn");
const closeMenu = document.getElementById("close-menu");

const mobileSidebar = document.getElementById("mobile-sidebar");
const menuOverlay = document.getElementById("menu-overlay");

function openMenu() {
    mobileSidebar.classList.remove("-translate-x-full");
    menuOverlay.classList.remove("hidden");
}

function closeMobileMenu() {
    mobileSidebar.classList.add("-translate-x-full");
    menuOverlay.classList.add("hidden");
}

menuBtn.addEventListener("click", openMenu);
closeMenu.addEventListener("click", closeMobileMenu);
menuOverlay.addEventListener("click", closeMobileMenu);

