// =====================================================
// KHAYT · js/confirmation.js
// Order confirmation and receipt. Everything shown here
// comes from the saved order, nothing is hardcoded.
// =====================================================
import { escapeHtml, formatPrice, stepsHTML } from "./main.js";
import { getCurrentUser, requireLogin } from "./auth.js";
import { getOrder } from "./orders.js";

const DAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const MONTHS_LONG = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];

const PAYMENT_LABELS = { cod: "Cash on delivery", "card-demo": "Credit / debit card (demo)" };
const SHIPPING_LABELS = {
  standard: { name: "Standard delivery", time: "2–4 working days" },
  express: { name: "Express delivery", time: "Next working day" },
};

/* ---------- Date helpers ---------- */
function addDays(date, days) {
  const result = new Date(date);
  result.setDate(result.getDate() + days);
  return result;
}

function dayLabel(date, withMonth) {
  return `${DAYS[date.getDay()]} ${date.getDate()}${withMonth ? " " + MONTHS[date.getMonth()] : ""}`;
}

function longDate(date) {
  return `${date.getDate()} ${MONTHS_LONG[date.getMonth()]} ${date.getFullYear()}`;
}

// An estimate based on the day the order was placed
function deliveryEstimate(order, placed) {
  if (order.shippingMethod === "express") return dayLabel(addDays(placed, 1), true);

  const start = addDays(placed, 3);
  const end = addDays(placed, 5);
  const sameMonth = start.getMonth() === end.getMonth();
  return `${dayLabel(start, !sameMonth)} – ${dayLabel(end, true)}`;
}

/* ---------- Build the receipt from the order ---------- */
function receiptHTML(order) {
  const placed = new Date(order.createdAt);
  const shipping = SHIPPING_LABELS[order.shippingMethod] || SHIPPING_LABELS.standard;
  const a = order.address;
  const t = order.totals;
  const isCard = order.paymentMethod === "card-demo";

  const items = order.items.map((item) => `
    <div class="receipt__row">
      <div class="receipt__img"><img src="${item.image}" alt=""></div>
      <div>
        <p class="receipt__name">${escapeHtml(item.name)}</p>
        <p class="receipt__meta">Size ${escapeHtml(item.size)} · ${escapeHtml(item.colour)}<span class="print-only"> · Qty ${item.quantity}</span></p>
      </div>
      <p class="qty num t-body-s">${item.quantity}</p>
      <p class="num t-body-s">${formatPrice(item.subtotal)}</p>
    </div>`).join("");

  return `
    <div class="receipt__band">
      <div><p class="receipt__label">Order number</p><p class="receipt__value">${escapeHtml(order.orderNumber)}</p></div>
      <div><p class="receipt__label">Order date</p><p class="receipt__value">${longDate(placed)}</p></div>
      <div><p class="receipt__label">Payment</p><p class="receipt__value">${PAYMENT_LABELS[order.paymentMethod] || ""}</p></div>
      <div><p class="receipt__label">Estimated delivery</p><p class="receipt__value">${deliveryEstimate(order, placed)}</p></div>
    </div>

    <div class="receipt__details">
      <div>
        <p class="receipt__label">Customer</p>
        <p>${escapeHtml(order.customer.name)}<br>${escapeHtml(order.customer.email)}<br>${escapeHtml(order.customer.phone)}</p>
      </div>
      <div>
        <p class="receipt__label">Shipping address</p>
        <p>Apartment ${escapeHtml(a.apartment)}, Building ${escapeHtml(a.building)}<br>${escapeHtml(a.street)}<br>${escapeHtml(a.area)}, ${escapeHtml(a.city)}, ${escapeHtml(a.country)}${a.notes ? `<br>Note: ${escapeHtml(a.notes)}` : ""}</p>
      </div>
      <div>
        <p class="receipt__label">Shipping method</p>
        <p>${shipping.name}<br>${shipping.time}<br>${t.shipping === 0 ? "Free" : formatPrice(t.shipping)}</p>
      </div>
    </div>

    <div class="receipt__items">
      <div class="receipt__row receipt__row--head">
        <span></span>
        <span class="receipt__label">Items</span>
        <span class="receipt__label qty num">Qty</span>
        <span class="receipt__label num">Price</span>
      </div>
      ${items}
    </div>

    <div class="receipt__totals">
      <div class="summary__row"><span>Subtotal</span><span>${formatPrice(t.subtotal)}</span></div>
      <div class="summary__row"><span>Shipping</span><span>${t.shipping === 0 ? "Free" : formatPrice(t.shipping)}</span></div>
      ${t.discount > 0 ? `<div class="summary__row summary__row--discount"><span>Discount (${escapeHtml(order.promoCode)})</span><span>− ${formatPrice(t.discount)}</span></div>` : ""}
      <div class="summary__total"><span>${isCard ? "Total paid by card (demo)" : "Total to pay on delivery"}</span><span>${formatPrice(t.total)}</span></div>
    </div>`;
}

/* ---------- Start ---------- */
async function init() {
  const user = getCurrentUser();
  const root = document.getElementById("confirm");
  document.getElementById("confirm-steps").innerHTML = stepsHTML(3);

  const orderNumber = new URLSearchParams(location.search).get("order");
  const order = orderNumber ? await getOrder(orderNumber) : null;

  // No such order, or it belongs to somebody else
  if (!order || order.userId !== user.uid) {
    root.innerHTML = `
      <h1 class="t-h2">We couldn't find that order</h1>
      <p class="confirm__lead">It may belong to a different account, or the link is incorrect.</p>
      <div class="confirm__actions">
        <a class="btn btn--primary" href="index.html#best-sellers">Continue shopping</a>
      </div>`;
    return;
  }

  document.title = `KHAYT · Order ${order.orderNumber}`;
  const firstName = order.customer.name.trim().split(/\s+/)[0];

  root.innerHTML = `
    <div class="confirm__icon">
      <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="10"/><path d="m9 12 2 2 4-4"/></svg>
    </div>
    <p class="print-only t-h3">KHAYT · Order receipt</p>
    <h1 class="t-h1">Thank you, ${escapeHtml(firstName)}!</h1>
    <p class="confirm__lead t-body-l">Your order has been placed. Here is your receipt for ${escapeHtml(order.customer.email)}.</p>

    <section class="receipt" aria-label="Order receipt">${receiptHTML(order)}</section>

    <div class="confirm__actions">
      <a class="btn btn--primary" href="index.html#best-sellers">Continue shopping</a>
      <button class="btn btn--secondary" type="button" id="print-button">Print receipt</button>
    </div>
    <p class="confirm__help">
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="2" y="4" width="20" height="16" rx="2"/><path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"/></svg>
      Questions about your order? hello@khayt.example
    </p>`;

  document.getElementById("print-button").addEventListener("click", () => window.print());
}

if (requireLogin()) init();