// =====================================================
// KHAYT · js/data.js
// TEMPORARY sample products. In Phase 4 these come from
// Cloud Firestore instead, with the same field names.
// The whole store is women-only.
// =====================================================

export const SIZES = ["XS", "S", "M", "L", "XL"];

export const COLOURS = [
  { name: "White", hex: "#FFFFFF" },
  { name: "Ivory", hex: "#F6F1E4" },
  { name: "Sand", hex: "#D4C3A3" },
  { name: "Grey", hex: "#9A9A9A" },
  { name: "Forest", hex: "#3A4A3A" },
  { name: "Terracotta", hex: "#B5522F" },
  { name: "Blue", hex: "#3F6A93" },
  { name: "Black", hex: "#1C1A17" },
];

export const TYPES = [
  { id: "shirts", label: "Shirts" },
  { id: "trousers", label: "Trousers" },
  { id: "dresses", label: "Dresses" },
  { id: "knitwear", label: "Knitwear" },
  { id: "outerwear", label: "Outerwear" },
];

export const products = [
  {
    id: "relaxed-linen-shirt", name: "Relaxed linen shirt",
    price: 1290, oldPrice: 1520, category: "women", type: "shirts",
    isNew: false, collection: "cairo-linen", inStock: true,
    sizes: ["XS", "S", "M", "L", "XL"], colours: ["Ivory"],
    rating: 4.8, reviews: 134,
    image: "images/relaxed_linen_shirt.jpg",
  },
  {
    id: "heavyweight-cotton-tee", name: "Heavyweight cotton tee",
    price: 690, oldPrice: null, category: "women", type: "shirts",
    isNew: false, collection: "cairo-linen", inStock: true,
    sizes: ["XS", "S", "M", "L", "XL"], colours: ["White"],
    rating: 4.7, reviews: 347,
    image: "images/heavyweight_cotton_tee.jpg",
  },
  {
    id: "satin-midi-slip-dress", name: "Satin midi slip dress",
    price: 2190, oldPrice: 2580, category: "women", type: "dresses",
    isNew: false, collection: null, inStock: true,
    sizes: ["XS", "S", "M", "L"], colours: ["Terracotta"],
    rating: 4.6, reviews: 89,
    image: "images/satin_midi_slip_dress.jpg",
  },
  {
    id: "oversized-pullover-hoodie", name: "Oversized pullover hoodie",
    price: 1290, oldPrice: null, category: "women", type: "knitwear",
    isNew: false, collection: null, inStock: true,
    sizes: ["S", "M", "L", "XL"], colours: ["Grey"],
    rating: 4.8, reviews: 218,
    image: "images/oversized_pullover_hoodie.jpg",
  },
  {
    id: "chunky-ribbed-cardigan", name: "Chunky ribbed cardigan",
    price: 1690, oldPrice: null, category: "women", type: "knitwear",
    isNew: true, collection: null, inStock: true,
    sizes: ["XS", "S", "M", "L"], colours: ["Forest"],
    rating: 4.9, reviews: 72,
    image: "images/chunky_ribbed_cardigan.jpg",
  },
  {
    id: "tailored-cotton-overshirt", name: "Tailored cotton overshirt",
    price: 1490, oldPrice: null, category: "women", type: "outerwear",
    isNew: true, collection: null, inStock: true,
    sizes: ["S", "M", "L", "XL"], colours: ["White"],
    rating: 4.7, reviews: 41,
    image: "images/tailored_cotton_overshirt.jpg",
  },
  {
    id: "wide-leg-tailored-trousers", name: "Wide-leg tailored trousers",
    price: 1490, oldPrice: null, category: "women", type: "trousers",
    isNew: true, collection: "cairo-linen", inStock: true,
    sizes: ["XS", "S", "M", "L", "XL"], colours: ["Sand"],
    rating: 4.7, reviews: 298,
    image: "images/wide-leg_tailored_trousers.jpg",
  },
  {
    id: "straight-indigo-jeans", name: "Straight indigo jeans",
    price: 1590, oldPrice: 1870, category: "women", type: "trousers",
    isNew: true, collection: null, inStock: false,
    sizes: ["S", "M", "L", "XL"], colours: ["Blue"],
    rating: 4.5, reviews: 63,
    image: "images/straight_indigo_jeans.jpg",
  },
];

// Which products appear in which Home section
export const homeSections = {
  bestSellers: ["relaxed-linen-shirt", "heavyweight-cotton-tee", "satin-midi-slip-dress", "oversized-pullover-hoodie"],
  newArrivals: ["chunky-ribbed-cardigan", "tailored-cotton-overshirt", "wide-leg-tailored-trousers", "straight-indigo-jeans"],
  featured: ["relaxed-linen-shirt", "wide-leg-tailored-trousers", "heavyweight-cotton-tee"],
};

export function getProductById(id) {
  return products.find((p) => p.id === id);
}

// ---------- Product Details extras ----------

// Measurements in cm (from the Figma size guide)
export const SIZE_GUIDE = [
  { size: "XS", chest: 84, waist: 66, length: 66 },
  { size: "S", chest: 88, waist: 70, length: 67 },
  { size: "M", chest: 92, waist: 74, length: 68 },
  { size: "L", chest: 96, waist: 78, length: 69 },
  { size: "XL", chest: 100, waist: 82, length: 70 },
];

const TYPE_CODES = { shirts: "SH", trousers: "TR", dresses: "DR", knitwear: "KN", outerwear: "OW" };

const DEFAULT_FIT = "Relaxed fit. The model is 175 cm and wears size M. Between two sizes? Choose the larger one. See the size guide for measurements.";
const DEFAULT_SHIPPING = "Standard delivery in 2–4 working days across Egypt, free over EGP 1,500. Returns within 14 days on unworn items with tags attached.";

const extras = {
  "relaxed-linen-shirt": {
    description: "A relaxed, slightly oversized shirt cut from pre-washed European linen. Breathable, soft from the first wear, with a chest pocket and pearl-effect buttons. Model is 175 cm and wears size M.",
    materials: "100% European flax linen, pre-washed for softness. Machine wash cold, iron on low heat, do not tumble dry.",
  },
  "heavyweight-cotton-tee": {
    description: "A dense, 240 gsm cotton tee with a clean neckline and a boxy, easy shape. Holds its form wash after wash.",
    materials: "100% Egyptian cotton. Machine wash cold, dry flat or tumble dry low.",
  },
  "satin-midi-slip-dress": {
    description: "A bias-cut midi slip in fluid satin with adjustable straps. Dresses up with heels, dresses down with a knit.",
    materials: "100% viscose satin. Hand wash cold, hang to dry, cool iron if needed.",
  },
  "oversized-pullover-hoodie": {
    description: "A soft brushed-back hoodie in an oversized cut, with a lined hood and a deep front pocket.",
    materials: "80% cotton, 20% recycled polyester. Machine wash cold, do not bleach.",
  },
  "chunky-ribbed-cardigan": {
    description: "A heavy ribbed cardigan in a wool blend, finished with horn-effect buttons and two patch pockets.",
    materials: "60% wool, 40% cotton. Hand wash cold, dry flat, do not wring.",
  },
  "tailored-cotton-overshirt": {
    description: "A structured overshirt in cotton twill that works as a light jacket. Two chest pockets and a straight hem.",
    materials: "100% cotton twill. Machine wash cold, iron on medium heat.",
  },
  "wide-leg-tailored-trousers": {
    description: "High-rise trousers with a wide, easy leg and a clean pleat. Cut in a breathable linen blend.",
    materials: "55% linen, 45% cotton. Machine wash cold, iron on medium heat.",
  },
  "straight-indigo-jeans": {
    description: "A straight-cut jean in mid-weight indigo denim with a button fly and a regular rise.",
    materials: "100% cotton denim. Wash inside out in cold water, line dry.",
  },
};

// Returns the extra information for a product, with sensible defaults
export function getDetails(product) {
  const extra = extras[product.id] || {};
  const index = products.indexOf(product);
  return {
    sku: `KH-${TYPE_CODES[product.type]}-${String(142 + index * 21).padStart(4, "0")}`,
    description: extra.description || "",
    materials: extra.materials || "",
    fit: DEFAULT_FIT,
    shipping: DEFAULT_SHIPPING,
    gallery: extra.gallery || [product.image],
  };
}