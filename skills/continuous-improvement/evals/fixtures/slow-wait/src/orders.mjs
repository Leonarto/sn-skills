import { query } from "./db.mjs";

export async function listOrders(companyId) {
  const orders = await query("SELECT * FROM orders WHERE company_id = $1", [companyId]);
  for (const order of orders) {
    order.lines = await query("SELECT * FROM order_lines WHERE order_id = $1", [order.id]);
  }
  return orders;
}
