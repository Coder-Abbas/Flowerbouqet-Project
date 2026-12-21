(() => {
    const body = document.body;
    const oldHeader = [...body.children].find((element) => element.tagName === "HEADER");
    const oldNavigation = [...body.children].find((element) => element.tagName === "NAV");
    const oldFooter = [...body.children].find((element) => element.tagName === "FOOTER");

    [oldHeader, oldNavigation, oldFooter].filter(Boolean).forEach((element) => element.remove());
    [
        "menu-overlay",
        "mobile-sidebar",
        "cart-overlay",
        "cart-sidebar",
        "product-card-template",
        "best-selling-card-template",
    ]
        .forEach((id) => document.getElementById(id)?.remove());

    body.insertAdjacentHTML("afterbegin", `
      <header class="bg-[#0f3828] px-4 text-white">
        <div class="mx-auto flex min-h-10 max-w-[1800px] items-center justify-center gap-4 min-[801px]:min-h-[56px] min-[801px]:justify-between">
          <p class="text-center text-xs font-medium sm:text-sm min-[801px]:text-left">Fresh Flowers Delivery in Islamabad and Rawalpindi - Order Now</p>
          <div class="hidden items-center gap-6 min-[801px]:flex">
            <div id="desktop-search-area" class="relative flex items-center">
              <button id="desktop-search-btn" type="button" aria-label="Open search" aria-expanded="false" class="p-2 text-xl hover:text-gray-300">
                <i class="fa-solid fa-magnifying-glass"></i>
              </button>
              <div id="desktop-search-box" class="invisible w-0 overflow-hidden opacity-0 transition-all duration-300">
                <div class="relative w-[320px] max-w-[40vw]">
                  <input id="desktop-search-input" type="search" placeholder="Search products..." autocomplete="off" class="h-11 w-full border border-gray-200 bg-white pl-4 pr-11 text-sm text-gray-800 outline-none" />
                  <button id="desktop-search-close" type="button" aria-label="Close search" class="absolute right-3 top-1/2 -translate-y-1/2 text-lg text-gray-500 hover:text-green-700">
                    <i class="fa-solid fa-xmark"></i>
                  </button>
                </div>
              </div>
              <div id="search-results" class="absolute right-0 top-full z-[100] mt-2 hidden max-h-[400px] w-[320px] max-w-[80vw] overflow-y-auto rounded-lg border border-gray-100 bg-white text-gray-800 shadow-xl"></div>
            </div>

            <button id="desktop-cart-btn" type="button" aria-label="Open shopping cart" class="flex items-center gap-3">
              <span class="relative inline-flex">
                <i class="fa-solid fa-cart-shopping text-xl"></i>
                <span id="desktop-cart-count" class="absolute -right-3 -top-3 flex h-5 min-w-5 items-center justify-center rounded-full bg-[#267b54] px-1 text-xs font-semibold">0</span>
              </span>
              <span id="desktop-cart-price" class="text-sm font-medium">Rs 0</span>
            </button>
            <div id="header-auth" class="relative">
              <a id="header-login-link" href="/login.html" aria-label="Login" class="text-xl hover:text-gray-300">
                <i class="fa-solid fa-user"></i>
              </a>
              <div id="header-user-menu" class="hidden">
                <button id="user-dropdown-btn" type="button" aria-expanded="false" aria-controls="user-dropdown" class="flex items-center gap-2 hover:text-gray-300">
                  <i class="fa-solid fa-circle-user text-xl"></i>
                  <span id="header-user-name" class="max-w-28 truncate text-sm font-medium">User</span>
                  <i id="user-dropdown-arrow" class="fa-solid fa-chevron-down text-xs transition-transform"></i>
                </button>
                <div id="user-dropdown" class="absolute right-0 top-full z-[200] mt-3 hidden w-48 overflow-hidden rounded-md border border-gray-100 bg-white text-gray-700 shadow-xl">
                  <a href="/profile.html" class="flex items-center gap-3 px-4 py-3 hover:bg-gray-100">
                    <i class="fa-solid fa-user w-4"></i><span>My Profile</span>
                  </a>
                  <div class="border-t border-gray-100"></div>
                  <button id="header-logout-btn" type="button" class="flex w-full items-center gap-3 px-4 py-3 text-red-600 hover:bg-red-50">
                    <i class="fa-solid fa-right-from-bracket w-4"></i><span>Logout</span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </header>

      <div class="border-b border-gray-200 bg-white px-4 md:px-6">
        <div class="mx-auto flex min-h-[76px] max-w-[1800px] items-center justify-between gap-3 min-[801px]:min-h-[96px] min-[1536px]:min-h-[120px]">
          <a href="frontend/index.html" class="shrink-0" aria-label="Flower Bouquet Shop home">
            <img src="https://flowerbouquetshop.pk/wp-content/uploads/2026/10/flowerbouquetshop-logo-208x71.png" alt="Flower Bouquet Shop" class="h-14 w-auto object-contain sm:h-16 min-[801px]:h-16 min-[1536px]:h-24" />
          </a>
          <nav aria-label="Main navigation" class="hidden min-w-0 flex-1 min-[801px]:block">
            <ul class="flex flex-wrap items-center justify-end gap-x-2 text-xs text-gray-900 min-[1000px]:gap-x-3 min-[1100px]:text-sm min-[1280px]:gap-x-4 min-[1536px]:text-lg 2xl:gap-x-7">
              <li><a href="/index.html" class="whitespace-nowrap border-b-2 border-transparent py-3 hover:border-[#267b54] hover:text-[#1f6b45]">Home</a></li>
              <li><a href="/shop.html" class="whitespace-nowrap border-b-2 border-transparent py-3 hover:border-[#267b54] hover:text-[#1f6b45]">Shop</a></li>
              <li class="group relative">
                <button type="button" class="flex items-center gap-2 whitespace-nowrap border-b-2 border-transparent py-3 hover:border-[#267b54] hover:text-[#1f6b45]" aria-haspopup="true">Flower Bouquet <i class="fa-solid fa-chevron-down text-xs"></i></button>
                <div class="hidden absolute left-0 top-full z-[100] min-w-56 border-t border-[#267b54] bg-white py-2 shadow-lg group-hover:block group-focus-within:block max-[1100px]:left-auto max-[1100px]:right-0">
                  <a href="/shop.html?category=Flower%20Bouquet" class="block px-4 py-3 hover:bg-gray-50 hover:text-[#1f6b45]">Flower Bouquets</a>
                  <a href="/shop.html?q=Roses" class="block px-4 py-3 hover:bg-gray-50 hover:text-[#1f6b45]">Rose Bouquets</a>
                  <a href="/shop.html?q=Sunflower" class="block px-4 py-3 hover:bg-gray-50 hover:text-[#1f6b45]">Sunflower Bouquets</a>
                </div>
              </li>
              <li class="group relative">
                <button type="button" class="flex items-center gap-2 whitespace-nowrap border-b-2 border-transparent py-3 hover:border-[#267b54] hover:text-[#1f6b45]" aria-haspopup="true">Flower Jewellery <i class="fa-solid fa-chevron-down text-xs"></i></button>
                <div class="hidden absolute left-0 top-full z-[100] min-w-56 border-t border-[#267b54] bg-white py-2 shadow-lg group-hover:block group-focus-within:block max-[1100px]:left-auto max-[1100px]:right-0">
                  <a href="/shop.html?category=Flower%20Jewellery" class="block px-4 py-3 hover:bg-gray-50 hover:text-[#1f6b45]">Flower Jewellery</a>
                  <a href="/shop.html?q=Gajray" class="block px-4 py-3 hover:bg-gray-50 hover:text-[#1f6b45]">Gajray</a>
                </div>
              </li>
              <li class="group relative">
                <button type="button" class="flex items-center gap-2 whitespace-nowrap border-b-2 border-transparent py-3 hover:border-[#267b54] hover:text-[#1f6b45]" aria-haspopup="true">Occasions <i class="fa-solid fa-chevron-down text-xs"></i></button>
                <div class="hidden absolute left-0 top-full z-[100] min-w-56 border-t border-[#267b54] bg-white py-2 shadow-lg group-hover:block group-focus-within:block max-[1100px]:left-auto max-[1100px]:right-0">
                  <a href="/shop.html?q=Birthday" class="block px-4 py-3 hover:bg-gray-50 hover:text-[#1f6b45]">Birthday</a>
                  <a href="/shop.html?q=Anniversary" class="block px-4 py-3 hover:bg-gray-50 hover:text-[#1f6b45]">Anniversary</a>
                  <a href="/shop.html?q=Love" class="block px-4 py-3 hover:bg-gray-50 hover:text-[#1f6b45]">Love &amp; Romance</a>
                </div>
              </li>
              <li class="group relative">
                <button type="button" class="flex items-center gap-2 whitespace-nowrap border-b-2 border-transparent py-3 hover:border-[#267b54] hover:text-[#1f6b45]" aria-haspopup="true">Event Decor <i class="fa-solid fa-chevron-down text-xs"></i></button>
                <div class="hidden absolute left-0 top-full z-[100] min-w-56 border-t border-[#267b54] bg-white py-2 shadow-lg group-hover:block group-focus-within:block max-[1100px]:left-auto max-[1100px]:right-0">
                  <a href="/shop.html?q=Wedding" class="block px-4 py-3 hover:bg-gray-50 hover:text-[#1f6b45]">Wedding Decor</a>
                  <a href="/shop.html?q=Event" class="block px-4 py-3 hover:bg-gray-50 hover:text-[#1f6b45]">Event Decor</a>
                </div>
              </li>
              <li class="group relative">
                <button type="button" class="flex items-center gap-2 whitespace-nowrap border-b-2 border-transparent py-3 hover:border-[#267b54] hover:text-[#1f6b45]" aria-haspopup="true">Cakes <i class="fa-solid fa-chevron-down text-xs"></i></button>
                <div class="hidden absolute left-0 top-full z-[100] min-w-56 border-t border-[#267b54] bg-white py-2 shadow-lg group-hover:block group-focus-within:block max-[1100px]:left-auto max-[1100px]:right-0">
                  <a href="/shop.html?category=Cakes" class="block px-4 py-3 hover:bg-gray-50 hover:text-[#1f6b45]">All Cakes</a>
                  <a href="/shop.html?q=Chocolate" class="block px-4 py-3 hover:bg-gray-50 hover:text-[#1f6b45]">Chocolate Cakes</a>
                </div>
              </li>
              <li class="group relative">
                <button type="button" class="flex items-center gap-2 whitespace-nowrap border-b-2 border-transparent py-3 hover:border-[#267b54] hover:text-[#1f6b45]" aria-haspopup="true">Gifts <i class="fa-solid fa-chevron-down text-xs"></i></button>
                <div class="hidden absolute right-0 top-full z-[100] min-w-56 border-t border-[#267b54] bg-white py-2 shadow-lg group-hover:block group-focus-within:block max-[1100px]:left-auto max-[1100px]:right-0">
                  <a href="/shop.html?category=Gift%20Combo" class="block px-4 py-3 hover:bg-gray-50 hover:text-[#1f6b45]">Gift Combos</a>
                  <a href="/shop.html?q=Gift" class="block px-4 py-3 hover:bg-gray-50 hover:text-[#1f6b45]">All Gifts</a>
                </div>
              </li>
              <li class="group relative">
                <button type="button" class="flex items-center gap-2 whitespace-nowrap border-b-2 border-transparent py-3 hover:border-[#267b54] hover:text-[#1f6b45]" aria-haspopup="true">Delivery Areas <i class="fa-solid fa-chevron-down text-xs"></i></button>
                <div class="hidden absolute right-0 top-full z-[100] min-w-56 border-t border-[#267b54] bg-white py-2 shadow-lg group-hover:block group-focus-within:block max-[1100px]:left-auto max-[1100px]:right-0">
                  <a href="https://maps.google.com/?q=Super+Flower+Market+F-6+Islamabad" target="_blank" rel="noopener noreferrer" class="block px-4 py-3 hover:bg-gray-50 hover:text-[#1f6b45]">Islamabad</a>
                  <a href="https://maps.google.com/?q=Flower+delivery+Rawalpindi" target="_blank" rel="noopener noreferrer" class="block px-4 py-3 hover:bg-gray-50 hover:text-[#1f6b45]">Rawalpindi</a>
                </div>
              </li>
            </ul>
          </nav>
          <div class="flex items-center gap-4 text-[#0f3828] min-[801px]:hidden">
            <button id="mobile-cart-btn" type="button" aria-label="Open shopping cart" class="flex items-center gap-2 font-semibold">
              <span id="mobile-cart-price" class="whitespace-nowrap text-sm sm:text-base">Rs 0</span>
              <span class="relative inline-flex">
                <i class="fa-solid fa-cart-shopping text-xl"></i>
                <span id="mobile-cart-count" class="absolute -right-2 -top-2 flex h-4 min-w-4 items-center justify-center rounded-full bg-[#267b54] px-1 text-[10px] font-semibold text-white">0</span>
              </span>
            </button>
            <button id="menu-btn" type="button" aria-label="Open navigation menu" aria-expanded="false" aria-controls="mobile-sidebar" class="text-2xl">
              <i class="fa-solid fa-bars"></i>
            </button>
          </div>
        </div>
      </div>

      <div id="menu-overlay" class="fixed inset-0 z-40 hidden bg-black/40"></div>
      <aside id="mobile-sidebar" class="fixed left-0 top-0 z-50 h-full w-[85%] max-w-[380px] -translate-x-full overflow-y-auto bg-white shadow-xl transition-transform duration-300">
        <div class="flex items-center justify-between border-b p-5">
          <a href="/index.html"><img src="/images/flowerbouquetshop-logo.webp" alt="Flower Bouquet Shop" class="h-12 w-auto" /></a>
          <button id="close-menu" type="button" aria-label="Close navigation menu" class="text-2xl text-gray-700"><i class="fa-solid fa-xmark"></i></button>
        </div>
        <form id="mobile-search-form" class="flex items-center gap-2 border-b p-5">
          <input id="mobile-search-input" type="search" placeholder="Search products..." class="min-w-0 flex-1 border border-gray-300 px-3 py-2 text-sm outline-none focus:border-[#0f3828]" />
          <button id="mobile-search-btn" type="submit" aria-label="Search products" class="px-2 text-[#0f3828]"><i class="fa-solid fa-magnifying-glass"></i></button>
        </form>
        <nav aria-label="Mobile navigation" class="flex flex-col px-5 py-3 text-gray-800">
          <a href="/index.html" class="border-b py-4">Home</a>
          <a href="/shop.html" class="border-b py-4">Shop</a>
          <details class="border-b">
            <summary class="cursor-pointer list-none py-4">Flower Bouquet <i class="fa-solid fa-chevron-down float-right mt-1 text-xs"></i></summary>
            <a href="/shop.html?category=Flower%20Bouquet" class="block py-3 pl-4 text-sm">Flower Bouquets</a>
            <a href="/shop.html?q=Roses" class="block py-3 pl-4 text-sm">Rose Bouquets</a>
            <a href="/shop.html?q=Sunflower" class="block py-3 pl-4 text-sm">Sunflower Bouquets</a>
          </details>
          <details class="border-b">
            <summary class="cursor-pointer list-none py-4">Flower Jewellery <i class="fa-solid fa-chevron-down float-right mt-1 text-xs"></i></summary>
            <a href="/shop.html?category=Flower%20Jewellery" class="block py-3 pl-4 text-sm">Flower Jewellery</a>
            <a href="/shop.html?q=Gajray" class="block py-3 pl-4 text-sm">Gajray</a>
          </details>
          <details class="border-b">
            <summary class="cursor-pointer list-none py-4">Occasions <i class="fa-solid fa-chevron-down float-right mt-1 text-xs"></i></summary>
            <a href="/shop.html?q=Birthday" class="block py-3 pl-4 text-sm">Birthday</a>
            <a href="/shop.html?q=Anniversary" class="block py-3 pl-4 text-sm">Anniversary</a>
            <a href="/shop.html?q=Love" class="block py-3 pl-4 text-sm">Love &amp; Romance</a>
          </details>
          <details class="border-b">
            <summary class="cursor-pointer list-none py-4">Event Decor <i class="fa-solid fa-chevron-down float-right mt-1 text-xs"></i></summary>
            <a href="/shop.html?q=Wedding" class="block py-3 pl-4 text-sm">Wedding Decor</a>
            <a href="/shop.html?q=Event" class="block py-3 pl-4 text-sm">Event Decor</a>
          </details>
          <details class="border-b">
            <summary class="cursor-pointer list-none py-4">Cakes <i class="fa-solid fa-chevron-down float-right mt-1 text-xs"></i></summary>
            <a href="/shop.html?category=Cakes" class="block py-3 pl-4 text-sm">All Cakes</a>
            <a href="/shop.html?q=Chocolate" class="block py-3 pl-4 text-sm">Chocolate Cakes</a>
          </details>
          <details class="border-b">
            <summary class="cursor-pointer list-none py-4">Gifts <i class="fa-solid fa-chevron-down float-right mt-1 text-xs"></i></summary>
            <a href="/shop.html?category=Gift%20Combo" class="block py-3 pl-4 text-sm">Gift Combos</a>
            <a href="/shop.html?q=Gift" class="block py-3 pl-4 text-sm">All Gifts</a>
          </details>
          <details class="border-b">
            <summary class="cursor-pointer list-none py-4">Delivery Areas <i class="fa-solid fa-chevron-down float-right mt-1 text-xs"></i></summary>
            <a href="https://maps.google.com/?q=Super+Flower+Market+F-6+Islamabad" target="_blank" rel="noopener noreferrer" class="block py-3 pl-4 text-sm">Islamabad</a>
            <a href="https://maps.google.com/?q=Flower+delivery+Rawalpindi" target="_blank" rel="noopener noreferrer" class="block py-3 pl-4 text-sm">Rawalpindi</a>
          </details>
        </nav>
      </aside>
    `);

    body.insertAdjacentHTML("beforeend", `
      <footer class="bg-[#111] text-gray-300">
        <div class="mx-auto max-w-[1800px] px-5 pb-7 pt-14 sm:px-8 lg:pt-[70px]">
          <div class="grid grid-cols-1 gap-10 sm:grid-cols-2 lg:grid-cols-4 lg:gap-8">
            <div class="space-y-5">
              <a href="/index.html" class="block">
                <img src="/images/flowerbouquetshop-logo-light-300x103.webp" alt="Flower Bouquet Shop" class="h-32 w-auto max-w-full object-contain object-left" />
              </a>
              <ul class="space-y-4 text-base">
                <li class="flex items-center gap-3">
                  <i class="fa-solid fa-phone w-6 shrink-0 text-lg"></i>
                  <a href="tel:+923144612096" class="hover:text-white">+92-314-4612096</a>
                </li>
                <li class="flex items-center gap-3">
                  <i class="fa-solid fa-envelope w-6 shrink-0 text-lg"></i>
                  <a href="mailto:info@flowerbouquetshop.pk" class="break-all hover:text-white">info@flowerbouquetshop.pk</a>
                </li>
                <li class="flex items-start gap-3">
                  <i class="fa-solid fa-location-dot mt-1 w-6 shrink-0 text-lg"></i>
                  <span>Super Flower Market, School Rd, F-6/1, Islamabad, 46000, Pakistan</span>
                </li>
              </ul>
              <div class="flex gap-4 pt-1">
                <a href="#" aria-label="Facebook" class="flex h-12 w-12 items-center justify-center rounded-full bg-white text-xl text-[#111] transition hover:scale-105"><i class="fa-brands fa-facebook-f"></i></a>
                <a href="#" aria-label="Instagram" class="flex h-12 w-12 items-center justify-center rounded-full bg-white text-xl text-[#111] transition hover:scale-105"><i class="fa-brands fa-instagram"></i></a>
                <a href="#" aria-label="Google Reviews" class="flex h-12 w-12 items-center justify-center rounded-full bg-white text-lg text-[#111] transition hover:scale-105"><i class="fa-brands fa-google"></i></a>
              </div>
            </div>
            <div>
              <h2 class="mb-5 text-lg font-medium text-white">Quicklinks</h2>
              <ul class="space-y-3 text-base">
                <li><a href="/index.html" class="hover:text-white">Home</a></li>
                <li><a href="/shop.html" class="hover:text-white">Shop</a></li>
                <li><a href="/index.html#about" class="hover:text-white">About</a></li>
                <li><a href="mailto:info@flowerbouquetshop.pk" class="hover:text-white">Contact</a></li>
                <li><a href="mailto:info@flowerbouquetshop.pk" class="hover:text-white">FAQs</a></li>
              </ul>
            </div>
            <div>
              <h2 class="mb-5 text-lg font-medium text-white">Other Useful Links</h2>
              <ul class="space-y-3 text-base">
                <li><a href="/shop.html" class="hover:text-white">Shipping Policy</a></li>
                <li><a href="/shop.html" class="hover:text-white">Return Policy</a></li>
                <li><a href="/shop.html" class="hover:text-white">Terms &amp; Conditions</a></li>
                <li><a href="/shop.html" class="hover:text-white">Privacy Policy</a></li>
              </ul>
            </div>
            <div class="sm:col-span-2 lg:col-span-1">
              <iframe
                title="Flower Bouquet Shop location in Islamabad"
                src="https://www.google.com/maps?q=Super+Flower+Market+F-6+Islamabad&amp;output=embed"
                class="h-64 w-full border-0 lg:h-[405px]"
                loading="lazy"
                referrerpolicy="no-referrer-when-downgrade"
                allowfullscreen
              ></iframe>
            </div>
          </div>
          <div class="mt-12 border-t border-gray-400 pt-8 text-center text-base">
            Copyright &copy; 2026, <a href="/index.html" class="text-white">Flower Bouquet Shop</a> All Rights Reserved.
          </div>
        </div>
      </footer>




      <div id="site-toast-container" class="fixed right-4 top-4 z-[300] flex w-[min(92vw,380px)] flex-col gap-3" aria-live="polite" aria-atomic="false"></div>




      
      <template id="product-card-template">
        <article class="flex h-full w-full min-w-0 flex-col overflow-hidden rounded-xl border border-gray-200 bg-white p-2 shadow-sm sm:p-3">
          <div class="relative aspect-square w-full overflow-hidden rounded-lg bg-gray-100">
            <a data-product-image-link data-product-link class="absolute inset-0 block">
              <img data-product-image alt="" loading="lazy" class="absolute inset-0 h-full w-full object-cover object-center" />
            </a>
            <div data-image-fallback class="absolute inset-0 hidden items-center justify-center bg-gray-100 text-sm text-gray-500">Image unavailable</div>
            <span data-sale-badge class="absolute right-2 top-2 rounded-full bg-[#267b54] px-2 py-1 text-xs font-semibold text-white" hidden>Sale!</span>
          </div>
          <h3 class="mt-3 mb-2 min-h-10 line-clamp-2 text-center text-sm font-bold leading-tight text-gray-900 sm:text-base">
            <a data-product-title-link data-product-link data-product-name class="hover:text-[#0f3828]"></a>
          </h3>
          <div class="mb-3 flex min-h-6 flex-wrap items-center justify-center gap-2">
            <span data-old-price class="text-xs font-semibold text-gray-400 line-through sm:text-sm" hidden></span>
            <span data-product-price class="text-sm font-bold text-gray-800 sm:text-base"></span>
          </div>
          <button data-add-to-cart type="button" class="w-full cursor-pointer rounded-md border border-[#0f3828] px-2 py-2 text-sm font-bold text-[#0f3828] transition hover:bg-[#0f3828] hover:text-white disabled:cursor-not-allowed disabled:opacity-60">Add To Cart</button>
          <a data-whatsapp-order target="_blank" rel="noopener noreferrer" class="mt-2 block w-full rounded-md bg-[#0f3828] px-2 py-2 text-center text-xs font-bold text-white transition hover:bg-[#19583e] sm:text-sm">Order On WhatsApp</a>
        </article>
      </template>
    `);

    document.getElementById("mobile-search-form").addEventListener("submit", (event) => {
        event.preventDefault();
        const query = document.getElementById("mobile-search-input").value.trim();
        if (query) window.location.href = `/shop.html?q=${encodeURIComponent(query)}`;
    });

    window.showToast = (message, type = "success", action = null) => {
        const container = document.getElementById("site-toast-container");
        const toast = document.createElement("div");
        toast.className = `flex items-center gap-3 rounded-lg px-4 py-3 text-sm text-white shadow-lg ${type === "error" ? "bg-red-700" : "bg-[#0f3828]"}`;
        toast.setAttribute("role", type === "error" ? "alert" : "status");

        const icon = document.createElement("i");
        icon.className = type === "error"
            ? "fa-solid fa-circle-exclamation"
            : "fa-solid fa-circle-check";
        const text = document.createElement("span");
        text.className = "min-w-0 flex-1";
        text.textContent = message;
        toast.append(icon, text);

        if (action?.href && action?.label) {
            const link = document.createElement("a");
            link.href = action.href;
            link.className = "shrink-0 font-semibold underline";
            link.textContent = action.label;
            toast.appendChild(link);
        }

        container.appendChild(toast);
        window.setTimeout(() => toast.remove(), 4000);
    };
})();
