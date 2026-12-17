// =====================================================
// KHAYT · js/favourites.js
// Favourite items storage. For now the list lives in
// localStorage; in Phase 4 these same functions will
// use Firestore (one list per user).
// =====================================================

const KEY = "khayt_favourites";

// Returns the list of favourite product ids, e.g. ["relaxed-linen-shirt", ...]
export function getFavourites() {
  try {
    return JSON.parse(localStorage.getItem(KEY) || "[]");
  } catch (error) {
    return [];
  }
}

export function isFavourite(productId) {
  return getFavourites().includes(productId);
}

// Adds the product if it is not a favourite, removes it if it is.
// Returns true if the product IS a favourite afterwards.
export function toggleFavourite(productId) {
  const list = getFavourites();
  const index = list.indexOf(productId);

  if (index === -1) list.push(productId);   // not there yet: add it
  else list.splice(index, 1);               // already there: remove it

  localStorage.setItem(KEY, JSON.stringify(list));
  window.dispatchEvent(new CustomEvent("khayt-favourites"));   // tells the page to redraw
  return index === -1;
}