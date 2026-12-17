// =====================================================
// KHAYT · js/favourites-page.js
// The Favourite items page: draws the products the
// shopper has hearted.
// =====================================================
import { getFavourites } from "./favourites.js";
import { getProductById } from "./data.js";
import { productCard } from "./products.js";

const content = document.getElementById("fav-content");
const empty = document.getElementById("fav-empty");
const count = document.getElementById("fav-count");
const grid = document.getElementById("fav-grid");

function render() {
  // ids -> products (filter(Boolean) drops any id that no longer exists)
  const items = getFavourites()
    .map((id) => getProductById(id))
    .filter(Boolean);

  const isEmpty = items.length === 0;
  content.hidden = isEmpty;
  empty.hidden = !isEmpty;
  if (isEmpty) return;

  count.textContent = `${items.length} item${items.length === 1 ? "" : "s"}`;
  grid.innerHTML = items.map((product) => productCard(product)).join("");
}

// Redraw whenever a heart is pressed (here or in another tab)
window.addEventListener("khayt-favourites", render);
window.addEventListener("storage", render);

render();