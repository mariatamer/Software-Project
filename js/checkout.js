// =====================================================
// KHAYT · js/checkout.js
// Checkout: summary, delivery area, payment demo,
// validation and placing the order.
// =====================================================
import { formatPrice, showToast, stepsHTML, escapeHtml } from "./main.js";
import { getCurrentUser, requireLogin } from "./auth.js";
import {
  getCart, getPromo, clearCart, clearPromo, calculateTotals, STANDARD_FEE, EXPRESS_FEE,
} from "./cart.js";
import { createOrder } from "./orders.js";
import { required, rules, validateAll, watchFields, setBusy, clearState } from "./forms.js";

/* ---------- Delivery areas ---------- */
const LOCATIONS = {
  Cairo: ["New Cairo — Fifth Settlement", "Nasr City", "Maadi", "Heliopolis", "Zamalek", "Shubra"],
  Giza: ["Dokki", "Mohandessin", "Sheikh Zayed", "6th of October", "Haram"],
  Alexandria: ["Smouha", "Sidi Gaber", "Montaza", "Miami", "Agami"],
};
const EXPRESS_CITIES = ["Cairo", "Giza"];   // express delivery is only here

/* ---------- Extra rules for this page ---------- */
// Card rules only apply when "Credit / debit card" is chosen
const cardOnly = (check) => (value, form) =>
  form.elements.payment.value === "card" ? check(value) : "";

function expiryMessage(value) {
  const match = /^(\d{2})\/(\d{2})$/.exec(value);
  if (!match) return "Enter a valid expiry date.";
  const month = Number(match[1]);
  const year = 2000 + Number(match[2]);
  if (month < 1 || month > 12) return "Enter a valid expiry date.";
  // valid until the end of the expiry month
  return new Date(year, month, 1) > new Date() ? "" : "This card has expired.";
}

const config = [
  { name: "fullName", rule: "fullName" },
  { name: "email", rule: "email" },
  { name: "phone", rule: "phoneRequired" },
  { name: "city", rule: required("Please select your city.") },
  { name: "area", rule: required("Please select your area.") },
  { name: "street", rule: required("Please enter your street address.") },
  { name: "building", rule: required("Please enter the building number.") },
  { name: "apartment", rule: required("Please enter your apartment number.") },
  { name: "cardNumber", rule: cardOnly((v) => (/^\d{16}$/.test(v.replace(/\s/g, "")) ? "" : "Enter a valid 16-digit card number.")) },
  { name: "cardName", rule: cardOnly((v) => (v.trim().length < 2 ? "Enter the name as shown on the card." : "")) },
  { name: "cardExpiry", rule: cardOnly(expiryMessage) },
  { name: "cardCvc", rule: cardOnly((v) => (/^\d{3,4}$/.test(v) ? "" : "Enter the 3 or 4-digit security code.")) },
];

function initCheckout() {
  const items = getCart();
  if (items.length === 0) {
    location.replace("cart.html");   // nothing to buy
    return;
  }

  const user = getCurrentUser();
  const form = document.getElementById("checkout-form");
  const button = document.getElementById("place-order");
  const citySelect = document.getElementById("city");
  const areaSelect = document.getElementById("area");
  const expressInput = document.getElementById("shipping-express");
  const standardInput = document.getElementById("shipping-standard");
  const shippingNote = document.getElementById("shipping-note");
  const cardPanel = document.getElementById("card-panel");

  document.getElementById("checkout-steps").innerHTML = stepsHTML(2);

  /* ----- Prefill from the account ----- */
  form.elements.fullName.value = user.fullName;
  form.elements.email.value = user.email;
  form.elements.phone.value = user.phone || "";

  /* ----- City -> Area ----- */
  citySelect.innerHTML = `<option value="">Select city</option>` +
    Object.keys(LOCATIONS).map((city) => `<option value="${city}">${city}</option>`).join("");

  function fillAreas() {
    const areas = LOCATIONS[citySelect.value] || [];
    areaSelect.innerHTML = `<option value="">${areas.length ? "Select area" : "Select a city first"}</option>` +
      areas.map((area) => `<option value="${area}">${area}</option>`).join("");
    areaSelect.disabled = areas.length === 0;
    clearState(form, "area");
  }

  // Express delivery only in Cairo and Giza
  function updateExpress() {
    const allowed = EXPRESS_CITIES.includes(citySelect.value) || citySelect.value === "";
    expressInput.disabled = !allowed;
    if (!allowed && expressInput.checked) standardInput.checked = true;
    shippingNote.textContent = allowed ? "" : "Express delivery is available in Cairo and Giza only.";
  }

  citySelect.addEventListener("change", () => {
    fillAreas();
    updateExpress();
    renderSummary();
  });
  fillAreas();

  /* ----- Shipping price labels and the summary ----- */
  const promo = getPromo();

  function renderSummary() {
    const method = form.elements.shipping.value;
    const totals = calculateTotals(items, promo, method);
    const standardFee = calculateTotals(items, promo, "standard").shipping;

    document.getElementById("standard-fee").textContent = standardFee === 0 ? "Free" : formatPrice(standardFee);
    document.getElementById("express-fee").textContent = formatPrice(EXPRESS_FEE);

    document.getElementById("mini-items").innerHTML = items.map((item) => `
      <div class="mini-item">
        <div class="mini-item__img"><img src="${item.image}" alt=""></div>
        <div>
          <p class="mini-item__name">${escapeHtml(item.name)}</p>
          <p class="mini-item__meta">${item.size} · ${item.colour} · Qty ${item.quantity}</p>
        </div>
        <p class="mini-item__price">${formatPrice(item.price * item.quantity)}</p>
      </div>`).join("");
    document.getElementById("items-count").textContent = `Your items (${totals.itemCount})`;

    document.getElementById("summary-rows").innerHTML = `
      <div class="summary__row"><span>Subtotal (${totals.itemCount} item${totals.itemCount === 1 ? "" : "s"})</span><span>${formatPrice(totals.subtotal)}</span></div>
      <div class="summary__row"><span>Shipping</span><span>${totals.shipping === 0 ? "Free" : formatPrice(totals.shipping)}</span></div>
      ${totals.discount > 0 ? `<div class="summary__row summary__row--discount"><span>Discount (${promo})</span><span>− ${formatPrice(totals.discount)}</span></div>` : ""}
      <div class="summary__total"><span>Total</span><span>${formatPrice(totals.total)}</span></div>
      <p class="summary__note">VAT included. Final price confirmed at checkout.</p>`;
  }

  form.elements.shipping.forEach((radio) => radio.addEventListener("change", renderSummary));

  /* ----- Payment method: show the card form only for "card" ----- */
  function updatePayment() {
    cardPanel.hidden = form.elements.payment.value !== "card";
  }
  form.elements.payment.forEach((radio) => radio.addEventListener("change", updatePayment));
  updatePayment();

  /* ----- Auto-format card fields as the user types ----- */
  const digitsOnly = (text) => text.replace(/\D/g, "");

  form.elements.cardNumber.addEventListener("input", (event) => {
    const digits = digitsOnly(event.target.value).slice(0, 16);
    event.target.value = digits.replace(/(.{4})/g, "$1 ").trim();   // 1234 5678 9012 3456
  });
  form.elements.cardExpiry.addEventListener("input", (event) => {
    let digits = digitsOnly(event.target.value).slice(0, 4);
    if (digits.length >= 3) digits = digits.slice(0, 2) + "/" + digits.slice(2);   // MM/YY
    event.target.value = digits;
  });
  form.elements.cardCvc.addEventListener("input", (event) => {
    event.target.value = digitsOnly(event.target.value).slice(0, 4);
  });

  /* ----- Validation ----- */
  watchFields(form, config);

  /* ----- Place the order ----- */
  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    if (!validateAll(form, config)) return;

    setBusy(button, true, "Placing order…");

    try {
      const method = form.elements.shipping.value;
      const paymentMethod = form.elements.payment.value === "card" ? "card-demo" : "cod";
      const totals = calculateTotals(items, promo, method);

      // NOTE: card number, expiry and security code are NOT part of the order.
      const order = await createOrder({
        userId: user.uid,
        customer: {
          name: form.elements.fullName.value.trim(),
          email: form.elements.email.value.trim(),
          phone: form.elements.phone.value.trim(),
        },
        address: {
          country: form.elements.country.value,
          city: form.elements.city.value,
          area: form.elements.area.value,
          street: form.elements.street.value.trim(),
          building: form.elements.building.value.trim(),
          apartment: form.elements.apartment.value.trim(),
          notes: form.elements.notes.value.trim(),
        },
        shippingMethod: method,
        paymentMethod,
        promoCode: promo,
        items: items.map((item) => ({
          productId: item.productId,
          name: item.name,
          image: item.image,
          size: item.size,
          colour: item.colour,
          price: item.price,
          quantity: item.quantity,
          subtotal: item.price * item.quantity,
        })),
        totals: {
          subtotal: totals.subtotal,
          discount: totals.discount,
          shipping: totals.shipping,
          total: totals.total,
        },
      });

      // Forget the card details right away
      form.elements.cardNumber.value = "";
      form.elements.cardName.value = "";
      form.elements.cardExpiry.value = "";
      form.elements.cardCvc.value = "";

      clearCart();
      clearPromo();
      location.replace(`confirmation.html?order=${encodeURIComponent(order.orderNumber)}`);
    } catch (error) {
      showToast("Please try again in a moment.", "error", "We couldn't place your order");
      setBusy(button, false);
    }
  });

  renderSummary();
}

// Only run if the visitor is logged in (otherwise requireLogin sends them to login)
if (requireLogin()) initCheckout();