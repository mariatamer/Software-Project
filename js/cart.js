// =====================================================
// KHAYT · js/cart.js
// Cart data layer: storage, quantities, promo code and totals.
// For now the cart lives in localStorage; in Phase 4 these
// same functions will use Firestore.
// =====================================================
import { updateCartBadge } from "./main.js";

const CART_KEY = "khayt_cart";
const PROMO_KEY = "khayt_promo";

// Business rules (change them here and every page follows)
export const FREE_SHIPPING_THRESHOLD = 1500;   // EGP
export const STANDARD_FEE = 60;                // EGP, when under the threshold
export const EXPRESS_FEE = 90;                 // EGP
export const MAX_QTY = 10;
export const PROMOS = { WELCOME10: 0.1 };      // code -> discount rate (10%)

/* ---------- Cart items ---------- */
export function getCart() {
  try {
    return JSON.parse(localStorage.getItem(CART_KEY) || "[]");
  } catch (error) {
    return [];
  }
}

export function saveCart(items) {
  localStorage.setItem(CART_KEY, JSON.stringify(items));
  updateCartBadge();
}

export function clearCart() {
  saveCart([]);
}

// One cart line per product + size + colour
export function addToCart(product, size, colour, quantity = 1) {
  const id = `${product.id}_${size}_${colour}`.replace(/\s+/g, "-");
  const items = getCart();
  const existing = items.find((item) => item.id === id);

  if (existing) {
    existing.quantity = Math.min(existing.quantity + quantity, MAX_QTY);
  } else {
    items.push({
      id,
      productId: product.id,
      name: product.name,
      price: product.price,
      image: product.image,
      size,
      colour,
      quantity,
    });
  }
  saveCart(items);
}

export function setQuantity(id, quantity) {
  const items = getCart();
  const item = items.find((i) => i.id === id);
  if (!item) return;
  item.quantity = Math.min(MAX_QTY, Math.max(1, quantity));
  saveCart(items);
}

export function removeItem(id) {
  saveCart(getCart().filter((item) => item.id !== id));
}

/* ---------- Promo code ---------- */
export function getPromo() {
  const code = localStorage.getItem(PROMO_KEY);
  return code && PROMOS[code] ? code : null;
}

// Returns true if the code is valid (and saves it)
export function applyPromo(code) {
  const clean = code.trim().toUpperCase();
  if (!PROMOS[clean]) return false;
  localStorage.setItem(PROMO_KEY, clean);
  return true;
}

export function clearPromo() {
  localStorage.removeItem(PROMO_KEY);
}

/* ---------- Totals (used by the Cart AND the Checkout) ---------- */
export function calculateTotals(items, promoCode = null, shippingMethod = "standard") {
  const subtotal = items.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const itemCount = items.reduce((sum, item) => sum + item.quantity, 0);
  const discount = Math.round(subtotal * (PROMOS[promoCode] || 0));

  let shipping = 0;
  if (items.length > 0) {
    if (shippingMethod === "express") shipping = EXPRESS_FEE;
    else shipping = subtotal >= FREE_SHIPPING_THRESHOLD ? 0 : STANDARD_FEE;
  }

  return { subtotal, itemCount, discount, shipping, total: subtotal - discount + shipping };
}