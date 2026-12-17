// =====================================================
// KHAYT · js/cart-page.js
// The Cart page: draws the items and the order summary,
// handles quantity, removing items and the promo code.
// =====================================================
import { icon } from "./icons.js";
import { formatPrice, showToast, stepsHTML } from "./main.js";
import {
  getCart, setQuantity, removeItem,
  getPromo, applyPromo, clearPromo,
  calculateTotals, FREE_SHIPPING_THRESHOLD, MAX_QTY,
} from "./cart.js";
import { productCard } from "./products.js";
import { homeSections, getProductById } from "./data.js";

/* ----- Elements on the page ----- */
const headEl = document.getElementById("cart-head");
const titleEl = document.getElementById("cart-title");
const contentEl = document.getElementById("cart-content");
const emptyEl = document.getElementById("cart-empty");
const itemsEl = document.getElementById("cart-items");
const bannerEl = document.getElementById("cart-banner");
const rowsEl = document.getElementById("summary-rows");
const promoForm = document.getElementById("promo-form");
const promoInput = document.getElementById("promo-input");
const promoField = document.getElementById("promo-field");
const promoHelper = document.getElementById("promo-helper");
const dialog = document.getElementById("remove-dialog");
const dialogText = document.getElementById("remove-text");

let pendingRemoveId = null;   // the item the shopper is about to remove

/* ----- Draw the page from the saved cart ----- */
function render() {
  const items = getCart();
  const promo = getPromo();
  const totals = calculateTotals(items, promo);

  document.getElementById("cart-steps").innerHTML = stepsHTML(1);

  // Empty cart: show the empty state and nothing else
  const isEmpty = items.length === 0;
  headEl.hidden = isEmpty;
  contentEl.hidden = isEmpty;
  emptyEl.hidden = !isEmpty;
  if (isEmpty) return;

  titleEl.textContent = `Shopping cart (${totals.itemCount})`;

  // Free delivery banner
  if (totals.subtotal >= FREE_SHIPPING_THRESHOLD) {
    bannerEl.className = "cart__banner";
    bannerEl.innerHTML = `${icon("truck", 20)}<span>You've unlocked free delivery on this order.</span>`;
  } else {
    const missing = FREE_SHIPPING_THRESHOLD - totals.subtotal;
    bannerEl.className = "cart__banner cart__banner--info";
    bannerEl.innerHTML = `${icon("truck", 20)}<span>Add ${formatPrice(missing)} more to unlock free delivery.</span>`;
  }

  // Item rows
  itemsEl.innerHTML = items.map((item) => {
    const link = `product-details.html?id=${item.productId}`;
    return `
      <article class="cart-item">
        <a class="cart-item__img" href="${link}" tabindex="-1" aria-hidden="true"><img src="${item.image}" alt=""></a>
        <div class="cart-item__info">
          <a class="cart-item__name" href="${link}">${item.name}</a>
          <p class="cart-item__meta">Size: ${item.size} · Colour: ${item.colour}</p>
          <p class="cart-item__unit">${formatPrice(item.price)}</p>
          <button class="cart-item__remove" type="button" data-remove="${item.id}">${icon("trash", 16)} Remove</button>
        </div>
        <div class="cart-item__side">
          <p class="t-price">${formatPrice(item.price * item.quantity)}</p>
          <div class="stepper" role="group" aria-label="Quantity of ${item.name}">
            <button type="button" data-qty="${item.id}" data-step="-1" aria-label="Decrease quantity" ${item.quantity <= 1 ? "disabled" : ""}>${icon("minus", 16)}</button>
            <span class="stepper__value">${item.quantity}</span>
            <button type="button" data-qty="${item.id}" data-step="1" aria-label="Increase quantity" ${item.quantity >= MAX_QTY ? "disabled" : ""}>${icon("plus", 16)}</button>
          </div>
        </div>
      </article>`;
  }).join("");

  // Summary rows
  rowsEl.innerHTML = `
    <div class="summary__row"><span>Subtotal (${totals.itemCount} item${totals.itemCount === 1 ? "" : "s"})</span><span>${formatPrice(totals.subtotal)}</span></div>
    <div class="summary__row"><span>Shipping</span><span>${totals.shipping === 0 ? "Free" : formatPrice(totals.shipping)}</span></div>
    ${totals.discount > 0 ? `<div class="summary__row summary__row--discount"><span>Discount (${promo})</span><span>− ${formatPrice(totals.discount)}</span></div>` : ""}
    <div class="summary__total"><span>Total</span><span>${formatPrice(totals.total)}</span></div>
    <p class="summary__note">VAT included. Final price confirmed at checkout.</p>`;

  // Promo field shows the applied code
  if (promo) {
    promoInput.value = promo;
    promoField.classList.remove("field--error");
    promoHelper.className = "field__helper field__helper--success";
    promoHelper.innerHTML = `${promo} applied · <button class="link-button" type="button" data-remove-promo>Remove</button>`;
  } else if (!promoField.classList.contains("field--error")) {
    promoHelper.className = "field__helper";
    promoHelper.textContent = "";
  }
}

/* ----- Quantity, remove ----- */
contentEl.addEventListener("click", (event) => {
  // Quantity + / -
  const qtyButton = event.target.closest("[data-qty]");
  if (qtyButton) {
    const item = getCart().find((i) => i.id === qtyButton.dataset.qty);
    setQuantity(item.id, item.quantity + Number(qtyButton.dataset.step));
    render();
    return;
  }

  // "Remove" opens the confirmation dialog
  const removeButton = event.target.closest("[data-remove]");
  if (removeButton) {
    const item = getCart().find((i) => i.id === removeButton.dataset.remove);
    pendingRemoveId = item.id;
    dialogText.textContent = `${item.name} · ${item.size} · ${item.colour} will be removed from your bag. You can add it again from the shop.`;
    dialog.showModal();
    return;
  }

  // Remove the promo code
  if (event.target.closest("[data-remove-promo]")) {
    clearPromo();
    promoInput.value = "";
    render();
  }
});

/* ----- Remove dialog buttons ----- */
document.getElementById("remove-cancel").addEventListener("click", () => dialog.close());
document.getElementById("remove-close").addEventListener("click", () => dialog.close());
document.getElementById("remove-confirm").addEventListener("click", () => {
  removeItem(pendingRemoveId);
  dialog.close();
  render();
  showToast("The item was removed from your bag.");
});
dialog.addEventListener("click", (event) => {
  if (event.target === dialog) dialog.close();   // click on the dark area
});

/* ----- Promo code form ----- */
promoForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const code = promoInput.value.trim();

  if (code === "") {
    showPromoError("Enter a promo code.");
    return;
  }
  if (!applyPromo(code)) {
    showPromoError("That code isn't valid.");
    return;
  }

  promoField.classList.remove("field--error");
  const totals = calculateTotals(getCart(), getPromo());
  showToast(`${getPromo()} — 10% off, you saved ${formatPrice(totals.discount)}.`, "success", "Promo code applied");
  render();
});

function showPromoError(message) {
  promoField.classList.add("field--error");
  promoHelper.className = "field__helper";
  promoHelper.textContent = message;
}

/* ----- "Most loved right now" under the empty state ----- */
document.getElementById("recs-grid").innerHTML = homeSections.bestSellers
  .map((id) => productCard(getProductById(id)))
  .join("");

render();