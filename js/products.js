// =====================================================
// KHAYT · js/products.js
// Product card, Home page, Product Details page.
// =====================================================
import { icon } from "./icons.js";
import { products, homeSections, getProductById, SIZES, COLOURS, SIZE_GUIDE, getDetails } from "./data.js";
import { formatPrice, showToast } from "./main.js";
import { addToCart } from "./cart.js";
import { isFavourite, toggleFavourite } from "./favourites.js";

/* =====================================================
   Product card (used on Home, Product page, Cart, Favourites...)
   ===================================================== */
export function productCard(product) {
  let badge = "";
  if (product.oldPrice) {
    const percent = Math.round((1 - product.price / product.oldPrice) * 100);
    badge = `<span class="product-card__badge">-${percent}%</span>`;
  }

  const oldPrice = product.oldPrice ? `<s>${formatPrice(product.oldPrice)}</s>` : "";
  const link = `product-details.html?id=${product.id}`;
  const saved = isFavourite(product.id);   // is this product already a favourite?

  return `
    <article class="product-card">
      <a class="product-card__media" href="${link}" tabindex="-1" aria-hidden="true">
        <img src="${product.image}" alt="" loading="lazy">
        ${badge}
      </a>
      <button class="product-card__wish" type="button" data-wishlist="${product.id}"
              data-tooltip="${saved ? "Remove from favourites" : "Add to favourites"}" data-tooltip-align="end"
              aria-pressed="${saved}" aria-label="Favourite: ${product.name}">${icon("heart", 18)}</button>
      <div class="product-card__info">
        <a class="product-card__name" href="${link}">${product.name}</a>
        <p class="product-card__price"><span>${formatPrice(product.price)}</span>${oldPrice}</p>
        <p class="product-card__rating">${icon("star-fill", 12)} ${product.rating.toFixed(1)} (${product.reviews})</p>
      </div>
    </article>
  `;
}

function renderGrid(containerId, ids) {
  const container = document.getElementById(containerId);
  if (!container) return;
  container.innerHTML = ids.map((id) => productCard(getProductById(id))).join("");
}

/* ---------- Favourite heart ---------- */
// One listener on the whole document catches clicks on any heart button,
// even for cards that are added to the page later ("event delegation").
document.addEventListener("click", (event) => {
  const button = event.target.closest("[data-wishlist]");
  if (!button) return;

  // toggleFavourite saves the change and tells us if it is a favourite now
  const nowSaved = toggleFavourite(button.dataset.wishlist);
  button.setAttribute("aria-pressed", String(nowSaved));
  button.dataset.tooltip = nowSaved ? "Remove from favourites" : "Add to favourites";
  showToast(nowSaved ? "Added to your favourites" : "Removed from your favourites");
});

/* =====================================================
   Home page
   ===================================================== */
function initHome() {
  renderGrid("best-sellers-grid", homeSections.bestSellers);
  renderGrid("new-arrivals-grid", homeSections.newArrivals);

  // Opened from another page with #section in the address (a footer or menu link)?
  // Scroll to that section now that the products are drawn.
  if (location.hash) {
    const target = document.getElementById(location.hash.slice(1));
    if (target) target.scrollIntoView();
  }
}

/* =====================================================
   Product Details page
   ===================================================== */
function initProduct() {
  const root = document.getElementById("pdp");
  const id = new URLSearchParams(location.search).get("id");
  const product = getProductById(id);

  // Wrong or missing id in the URL
  if (!product) {
    root.innerHTML = `
      <div class="empty-state">
        <h1 class="t-h3">We couldn't find that product</h1>
        <a class="btn btn--primary" href="index.html#best-sellers">Back to the shop</a>
      </div>`;
    document.getElementById("related").hidden = true;
    return;
  }

  const details = getDetails(product);
  const saved = isFavourite(product.id);

  // What the shopper has chosen so far. Size starts EMPTY on purpose.
  const state = { size: null, colour: product.colours[0], quantity: 1 };

  document.title = `KHAYT · ${product.name}`;

  /* ----- Breadcrumb ----- */
  document.getElementById("pdp-crumbs").innerHTML = `
    <li><a href="index.html">Home</a></li>
    <li>Women</li>
    <li aria-current="page">${product.name}</li>`;

  /* ----- Pieces of HTML ----- */
  const percent = product.oldPrice ? Math.round((1 - product.price / product.oldPrice) * 100) : 0;

  const thumbs = details.gallery.length > 1
    ? details.gallery.map((src, i) => `
        <button class="pdp__thumb" type="button" data-thumb="${i}" aria-current="${i === 0}" aria-label="Show image ${i + 1}">
          <img src="${src}" alt="">
        </button>`).join("")
    : "";

  const swatches = product.colours.map((name) => {
    const hex = COLOURS.find((c) => c.name === name).hex;
    return `<button class="swatch" type="button" data-colour="${name}" aria-pressed="${name === state.colour}"
              aria-label="${name}" title="${name}" style="background:${hex}"></button>`;
  }).join("");

  const sizeChips = SIZES.map((s) => {
    const available = product.sizes.includes(s) && product.inStock;
    return `<button class="chip" type="button" data-size="${s}" aria-pressed="false" ${available ? "" : "disabled"}>${s}</button>`;
  }).join("");

  const stockTag = product.inStock
    ? `<span class="stock-tag">In stock</span>`
    : `<span class="stock-tag stock-tag--out">Out of stock</span>`;

  const stockLine = product.inStock
    ? `<p class="pdp__stock-line">${icon("check-circle", 18)} In stock — ships within 24 hours</p>`
    : `<p class="pdp__stock-line pdp__stock-line--out">Currently out of stock</p>`;

  /* ----- Build the whole page content ----- */
  root.innerHTML = `
    <div class="pdp__gallery">
      <div class="pdp__thumbs">${thumbs}</div>
      <div class="pdp__main">
        <img id="main-image" src="${details.gallery[0]}" alt="${product.name}">
        <button class="pdp__zoom" type="button" data-zoom data-tooltip="Zoom image" data-tooltip-align="end" aria-label="Zoom image">${icon("plus", 20)}</button>
      </div>
    </div>

    <div class="pdp__info">
      <p class="pdp__meta">${stockTag}<span>SKU ${details.sku}</span></p>
      <h1 class="t-h2">${product.name}</h1>
      <p class="pdp__rating">
        <span class="pdp__stars" aria-hidden="true">${icon("star-fill", 14).repeat(5)}</span>
        <span>${product.rating.toFixed(1)} · ${product.reviews} reviews</span>
      </p>
      <p class="pdp__price">
        <strong>${formatPrice(product.price)}</strong>
        ${product.oldPrice ? `<s>${formatPrice(product.oldPrice)}</s><span class="product-card__badge" style="position:static">-${percent}%</span>` : ""}
      </p>
      <p class="pdp__desc t-body-m">${details.description}</p>

      <div>
        <div class="pdp__option-head">
          <span class="t-label">Colour<span id="colour-name">${state.colour}</span></span>
        </div>
        <div class="chip-row" role="group" aria-label="Colour">${swatches}</div>
      </div>

      <div>
        <div class="pdp__option-head">
          <span class="t-label" id="size-label">Size</span>
          <button class="link t-body-s" type="button" data-open-size-guide
                  style="background:none;border:0;padding:0;cursor:pointer;display:inline-flex;gap:6px;align-items:center">${icon("ruler", 16)} Size guide</button>
        </div>
        <div class="chip-row pdp__sizes" id="size-group" role="group" aria-labelledby="size-label" tabindex="-1">${sizeChips}</div>
        <p class="pdp__size-error" id="size-error" role="alert" hidden>Please select a size.</p>
      </div>

      <div class="pdp__buy">
        <div class="stepper" role="group" aria-label="Quantity">
          <button type="button" data-step="-1" aria-label="Decrease quantity">${icon("minus", 16)}</button>
          <span class="stepper__value" id="qty-value" aria-live="polite">1</span>
          <button type="button" data-step="1" aria-label="Increase quantity">${icon("plus", 16)}</button>
        </div>
        <button class="btn btn--primary" type="button" id="add-button"></button>
        <button class="pdp__wish" type="button" data-wishlist="${product.id}" aria-pressed="${saved}"
                data-tooltip="${saved ? "Remove from favourites" : "Add to favourites"}" data-tooltip-align="end"
                aria-label="Favourite: ${product.name}">${icon("heart", 20)}</button>
      </div>

      ${stockLine}

      <div class="pdp__perks">
        <div class="perk">${icon("truck", 20)}<div><p class="perk__title">Free delivery over EGP 1,500</p><p class="perk__desc">Standard delivery in 2–4 working days across Egypt</p></div></div>
        <div class="perk">${icon("returns", 20)}<div><p class="perk__title">Free returns within 14 days</p><p class="perk__desc">Unworn items with tags attached</p></div></div>
        <div class="perk">${icon("shield", 20)}<div><p class="perk__title">Secure checkout</p><p class="perk__desc">Cash on delivery or card — your details stay private</p></div></div>
      </div>

      <div class="pdp__acc">
        <details class="filter-group" open><summary>Materials &amp; care</summary><div class="filter-group__content"><p>${details.materials}</p></div></details>
        <details class="filter-group"><summary>Fit &amp; sizing</summary><div class="filter-group__content"><p>${details.fit}</p></div></details>
        <details class="filter-group"><summary>Shipping &amp; returns</summary><div class="filter-group__content"><p>${details.shipping}</p></div></details>
      </div>
    </div>
  `;

  /* ----- Elements we will keep updating ----- */
  const addButton = document.getElementById("add-button");
  const sizeError = document.getElementById("size-error");
  const sizeGroup = document.getElementById("size-group");
  const qtyValue = document.getElementById("qty-value");
  const mainImage = document.getElementById("main-image");

  // Button text and state depend on what has been chosen
  function updateBuyButton() {
    if (!product.inStock) {
      addButton.textContent = "Out of stock";
      addButton.disabled = true;
    } else if (!state.size) {
      addButton.textContent = "Select a size";
      addButton.setAttribute("aria-disabled", "true");   // looks disabled, but can still be clicked to show the error
    } else {
      addButton.textContent = "Add to cart";
      addButton.removeAttribute("aria-disabled");
    }
  }

  function updateQuantity() {
    qtyValue.textContent = state.quantity;
    root.querySelector('[data-step="-1"]').disabled = state.quantity <= 1;
    root.querySelector('[data-step="1"]').disabled = state.quantity >= 10;
  }

  updateBuyButton();
  updateQuantity();

  /* ----- Clicks inside the product area ----- */
  root.addEventListener("click", (event) => {
    // 1. Thumbnails
    const thumb = event.target.closest("[data-thumb]");
    if (thumb) {
      mainImage.src = details.gallery[Number(thumb.dataset.thumb)];
      mainImage.style.visibility = "visible";
      root.querySelectorAll("[data-thumb]").forEach((t) => t.setAttribute("aria-current", String(t === thumb)));
    }

    // 2. Zoom
    if (event.target.closest("[data-zoom]")) {
      document.getElementById("zoom-img").src = mainImage.src;
      document.getElementById("zoom-dialog").showModal();
    }

    // 3. Colour
    const colour = event.target.closest("[data-colour]");
    if (colour) {
      state.colour = colour.dataset.colour;
      root.querySelectorAll("[data-colour]").forEach((c) => c.setAttribute("aria-pressed", String(c === colour)));
      document.getElementById("colour-name").textContent = state.colour;
    }

    // 4. Size
    const size = event.target.closest("[data-size]");
    if (size && !size.disabled) {
      state.size = size.dataset.size;
      root.querySelectorAll("[data-size]").forEach((s) => s.setAttribute("aria-pressed", String(s === size)));
      sizeError.hidden = true;
      updateBuyButton();
    }

    // 5. Quantity
    const step = event.target.closest("[data-step]");
    if (step) {
      state.quantity = Math.min(10, Math.max(1, state.quantity + Number(step.dataset.step)));
      updateQuantity();
    }

    // 6. Size guide
    if (event.target.closest("[data-open-size-guide]")) {
      document.getElementById("size-dialog").showModal();
    }

    // 7. Add to cart
    if (event.target.closest("#add-button") && product.inStock) {
      if (!state.size) {
        sizeError.hidden = false;      // "Please select a size."
        sizeGroup.focus();
        return;
      }
      addToCart(product, state.size, state.colour, state.quantity);
      showToast("Added to your bag");
    }
  });

  /* ----- Size guide table + dialogs ----- */
  document.getElementById("size-table-body").innerHTML = SIZE_GUIDE.map((row) => `
    <tr><td>${row.size}</td><td>${row.chest}</td><td>${row.waist}</td><td>${row.length}</td></tr>`).join("");

  document.querySelectorAll("dialog").forEach((dialog) => {
    // close button
    dialog.querySelectorAll("[data-close-dialog]").forEach((btn) => btn.addEventListener("click", () => dialog.close()));
    // click on the dark area outside the box
    dialog.addEventListener("click", (event) => {
      if (event.target === dialog) dialog.close();
    });
  });

  /* ----- You may also like: the other products ----- */
  const others = products.filter((p) => p.id !== product.id);
  renderGrid("related-grid", others.slice(0, 4).map((p) => p.id));
}

/* ---------- Run the right code for the current page ---------- */
const page = document.body.dataset.page;
if (page === "home") initHome();
if (page === "product") initProduct();