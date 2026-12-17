// =====================================================
// KHAYT · js/main.js
// Shared on every page: header, footer, drawer, toast,
// cart badge, account menu.
// =====================================================
import { icon } from "./icons.js";
import { onAuthChange, logoutUser } from "./auth.js";

/* ---------- Small helpers other files can import ---------- */

// 1290 -> "EGP 1,290"
export function formatPrice(amount) {
  return "EGP " + amount.toLocaleString("en-US");
}

// Makes text safe to put inside HTML. ALWAYS use it for text that a
// visitor typed (names, emails), so nobody can inject code into the page.
export function escapeHtml(text) {
  const map = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" };
  return String(text).replace(/[&<>"']/g, (character) => map[character]);
}

// Phase 2 only: the cart lives in localStorage. In Phase 4 it moves to Firestore.
export function getCartCount() {
  try {
    const items = JSON.parse(localStorage.getItem("khayt_cart") || "[]");
    return items.reduce((sum, item) => sum + item.quantity, 0);
  } catch (error) {
    return 0;
  }
}

export function updateCartBadge() {
  const badge = document.querySelector("[data-cart-count]");
  if (!badge) return;
  const count = getCartCount();
  badge.textContent = count;
  badge.hidden = count === 0;
}

/* ---------- Toast notification ---------- */
// type: "success" | "error" | "info".  A title makes it the larger toast.
export function showToast(message, type = "success", title = "") {
  let region = document.querySelector(".toast-region");
  if (!region) {
    region = document.createElement("div");
    region.className = "toast-region";
    region.setAttribute("role", "status");
    region.setAttribute("aria-live", "polite");
    document.body.appendChild(region);
  }

  const rich = Boolean(title);
  const toast = document.createElement("div");
  toast.className = "toast" + (type === "error" ? " toast--error" : "") + (rich ? " toast--rich" : "");

  let iconHtml;
  if (rich) {
    const name = type === "error" ? "alert" : "check-circle";
    iconHtml = `<span class="toast__icon toast__icon--plain">${icon(name, 20)}</span>`;
  } else {
    const name = type === "error" ? "close" : type === "info" ? "info" : "check";
    iconHtml = `<span class="toast__icon">${icon(name, 16)}</span>`;
  }
  const titleHtml = rich ? `<span class="toast__title">${title}</span>` : "";
  const closeHtml = rich ? `<button class="toast__close" type="button" aria-label="Dismiss">${icon("close", 16)}</button>` : "";

  toast.innerHTML = `${iconHtml}<span class="toast__text">${titleHtml}<span>${message}</span></span>${closeHtml}`;
  region.appendChild(toast);

  if (rich) toast.querySelector(".toast__close").addEventListener("click", () => toast.remove());
  setTimeout(() => toast.remove(), 4000);
}

/* ---------- Checkout steps: Cart > Details & payment > Confirmation ---------- */
// current = 1, 2 or 3
export function stepsHTML(current) {
  const labels = ["Cart", "Details & payment", "Confirmation"];
  return `
    <ol class="steps" aria-label="Checkout progress">
      ${labels.map((label, index) => {
        const number = index + 1;
        const state = number < current ? "is-done" : number === current ? "is-current" : "";
        const mark = number < current ? icon("check", 14) : number;
        const aria = number === current ? ' aria-current="step"' : "";
        const line = number < labels.length ? '<li class="steps__line" aria-hidden="true"></li>' : "";
        return `<li class="steps__item ${state}"${aria}><span class="steps__num">${mark}</span><span class="steps__label">${label}</span></li>${line}`;
      }).join("")}
    </ol>`;
}

/* ---------- Header ---------- */
// Every link goes to a section of the Home page.
// On the Home page it just scrolls; from another page it returns Home, at that section.
const NAV_LINKS = [
  { label: "Home", href: "index.html" },
  { label: "Shop", href: "index.html#best-sellers" },
  { label: "New Arrivals", href: "index.html#new-arrivals" },
];

function navItems() {
  return NAV_LINKS.map((link) => `<li><a href="${link.href}">${link.label}</a></li>`).join("");
}

function renderHeader() {
  const target = document.getElementById("site-header");
  if (!target) return;

  target.innerHTML = `
    <div class="announce">
      <div class="container announce__inner">
        <p class="announce__text">Free delivery across Egypt on orders over EGP 1,500 · Easy 14-day returns</p>
      </div>
    </div>

    <header class="site-header">
      <div class="container site-header__inner">
        <button class="icon-btn site-header__menu" type="button" data-open-drawer data-tooltip="Menu" data-tooltip-align="start" aria-label="Open menu">${icon("menu")}</button>

        <a class="logo" href="index.html" aria-label="KHAYT home">
          <span class="logo__mark">K</span>
          <span class="logo__word">KHAYT</span>
        </a>

        <nav class="main-nav" aria-label="Main">
          <ul>${navItems()}</ul>
        </nav>

        <div class="site-header__actions">
          <div class="account hide-mobile" data-account></div>
          <a class="icon-btn hide-mobile" href="favourites.html" data-tooltip="Favourite items" aria-label="Favourite items">${icon("heart")}</a>
          <a class="icon-btn" href="cart.html" data-tooltip="Shopping bag" data-tooltip-align="end" aria-label="Shopping bag">
            ${icon("bag")}
            <span class="cart-count" data-cart-count hidden>0</span>
          </a>
        </div>
      </div>
    </header>

    <div class="drawer" id="drawer">
      <div class="drawer__backdrop" data-close-drawer></div>
      <div class="drawer__panel" role="dialog" aria-modal="true" aria-label="Menu">
        <div class="drawer__top">
          <a class="logo" href="index.html"><span class="logo__mark">K</span><span class="logo__word">KHAYT</span></a>
          <button class="icon-btn" type="button" data-close-drawer aria-label="Close menu">${icon("close")}</button>
        </div>
        <nav class="drawer__nav" aria-label="Mobile"><ul>${navItems()}<li><a href="favourites.html">Favourite items</a></li></ul></nav>
        <a class="btn btn--secondary btn--full" href="login.html" data-drawer-account>Log in</a>
      </div>
    </div>
  `;

  highlightCurrentLink(target);
  setupDrawer();
  updateCartBadge();
  onAuthChange(renderAccount);   // draws the account icon / menu, and redraws on login or logout
}

// Marks the link of the page you are on (adds aria-current="page")
function highlightCurrentLink(root) {
  const current = (location.pathname.split("/").pop() || "index.html") + location.search;
  root.querySelectorAll(".main-nav a, .drawer__nav a").forEach((link) => {
    if (link.getAttribute("href") === current) {
      link.setAttribute("aria-current", "page");
    }
  });
}

function setupDrawer() {
  const drawer = document.getElementById("drawer");
  if (!drawer) return;

  const open = () => drawer.classList.add("is-open");
  const close = () => drawer.classList.remove("is-open");

  document.querySelectorAll("[data-open-drawer]").forEach((btn) => btn.addEventListener("click", open));
  drawer.querySelectorAll("[data-close-drawer]").forEach((btn) => btn.addEventListener("click", close));
  // choosing a menu item closes the menu (so the page below is visible)
  drawer.querySelectorAll(".drawer__nav a").forEach((link) => link.addEventListener("click", close));
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") close();
  });
}

/* ---------- Account icon / menu (changes when the user logs in or out) ---------- */
function renderAccount(user) {
  const holder = document.querySelector("[data-account]");
  const drawerLink = document.querySelector("[data-drawer-account]");

  if (holder) {
    if (user) {
      holder.innerHTML = `
        <button class="icon-btn" type="button" data-account-toggle data-tooltip="My account" aria-haspopup="true" aria-expanded="false" aria-label="Account menu">${icon("user")}</button>
        <div class="account__menu" hidden>
          <p class="account__name">${escapeHtml(user.fullName)}</p>
          <p class="account__email">${escapeHtml(user.email)}</p>
          <button class="btn btn--secondary btn--s btn--full" type="button" data-logout>Log out</button>
        </div>`;
    } else {
      holder.innerHTML = `<a class="icon-btn" href="login.html" data-tooltip="Log in" aria-label="Log in">${icon("user")}</a>`;
    }
  }

  if (drawerLink) {
    if (user) {
      drawerLink.textContent = "Log out";
      drawerLink.setAttribute("href", "#");
      drawerLink.setAttribute("data-logout", "");
    } else {
      drawerLink.textContent = "Log in";
      drawerLink.setAttribute("href", "login.html");
      drawerLink.removeAttribute("data-logout");
    }
  }
}

function closeAccountMenu() {
  const menu = document.querySelector(".account__menu");
  const toggle = document.querySelector("[data-account-toggle]");
  if (menu) menu.hidden = true;
  if (toggle) toggle.setAttribute("aria-expanded", "false");
}

// One click listener for the whole page (event delegation)
document.addEventListener("click", async (event) => {
  // open / close the account menu
  const toggle = event.target.closest("[data-account-toggle]");
  if (toggle) {
    const menu = document.querySelector(".account__menu");
    const willOpen = menu.hidden;
    menu.hidden = !willOpen;
    toggle.setAttribute("aria-expanded", String(willOpen));
    return;
  }

  // log out
  if (event.target.closest("[data-logout]")) {
    event.preventDefault();
    await logoutUser();
    closeAccountMenu();
    showToast("You've been logged out.");
    // pages that need a login (checkout, confirmation) send you home
    if (document.body.dataset.protected === "true") {
      setTimeout(() => location.replace("index.html"), 800);
    }
    return;
  }

  // a click anywhere else closes the menu
  if (!event.target.closest(".account")) closeAccountMenu();
});

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape") closeAccountMenu();
});

/* ---------- Footer ---------- */
function renderFooter() {
  const target = document.getElementById("site-footer");
  if (!target) return;

  target.innerHTML = `
    <footer class="site-footer">
      <div class="container">
        <div class="footer__grid">
          <div>
            <a class="logo" href="index.html" style="color: inherit">
              <span class="logo__mark" style="border-color: currentColor">K</span>
              <span class="logo__word">KHAYT</span>
            </a>
            <p class="footer__tagline">Quiet, well-made clothing designed in Cairo. Natural fabrics, honest prices.</p>
            <div class="footer__social">
              <span data-tooltip="Instagram">${icon("instagram", 18)}</span>
              <span data-tooltip="Facebook">${icon("facebook", 18)}</span>
              <span data-tooltip="YouTube">${icon("youtube", 18)}</span>
            </div>
          </div>

          <div>
            <h3 class="footer__title">Shop</h3>
            <ul class="footer__list">
              <li><a href="index.html#new-arrivals">New Arrivals</a></li>
              <li><a href="index.html#best-sellers">Best sellers</a></li>
              <li><a href="index.html#sale">Sale</a></li>
            </ul>
          </div>

          <div>
            <h3 class="footer__title">Help</h3>
            <ul class="footer__list">
              <li>Delivery</li>
              <li>Returns &amp; exchanges</li>
              <li>Size guide</li>
              <li>FAQs</li>
              <li>Contact us</li>
            </ul>
          </div>

          <div>
            <h3 class="footer__title">Contact</h3>
            <ul class="footer__list footer__contact">
              <li>${icon("phone", 16)}<span>+20 10 0000 0000</span></li>
              <li>${icon("mail", 16)}<span>hello@khayt.example</span></li>
              <li>${icon("map-pin", 16)}<span>Cairo, Egypt</span></li>
            </ul>
            <div class="footer__pay"><span>COD</span><span>VISA</span><span>MASTERCARD</span><span>MEEZA</span></div>
          </div>
        </div>

        <div class="footer__bottom">
          <p>© 2026 KHAYT. All rights reserved. Prices in EGP, VAT included.</p>
          <nav aria-label="Legal">
            <span>Privacy Policy</span>
            <span>Terms &amp; Conditions</span>
            <span>Cookies</span>
          </nav>
        </div>
      </div>
    </footer>
  `;
}

/* ---------- Start ---------- */
// If an image file is missing, hide the broken-image icon (the beige block stays)
document.addEventListener(
  "error",
  (event) => {
    if (event.target.tagName === "IMG") event.target.style.visibility = "hidden";
  },
  true
);

renderHeader();
renderFooter();