// =====================================================
// KHAYT · js/orders.js
// Orders data layer. For now orders live in localStorage;
// in Phase 4 these same functions will use Firestore.
// =====================================================

const ORDERS_KEY = "khayt_orders";

export function getOrders() {
  try {
    return JSON.parse(localStorage.getItem(ORDERS_KEY) || "[]");
  } catch (error) {
    return [];
  }
}

// Saves a new order and returns it, with its order number: KH-YYMMDD-0001
// (async because Firestore will be async too)
export async function createOrder(orderData) {
  const orders = getOrders();
  const now = new Date();

  const yy = String(now.getFullYear()).slice(-2);
  const mm = String(now.getMonth() + 1).padStart(2, "0");
  const dd = String(now.getDate()).padStart(2, "0");
  const prefix = `KH-${yy}${mm}${dd}`;

  const todaysCount = orders.filter((o) => o.orderNumber.startsWith(prefix)).length;
  const orderNumber = `${prefix}-${String(todaysCount + 1).padStart(4, "0")}`;

  const order = {
    ...orderData,
    id: orderNumber,
    orderNumber,
    createdAt: now.toISOString(),
    status: "placed",
  };

  orders.push(order);
  localStorage.setItem(ORDERS_KEY, JSON.stringify(orders));
  return order;
}

export async function getOrder(orderNumber) {
  return getOrders().find((o) => o.orderNumber === orderNumber) || null;
}