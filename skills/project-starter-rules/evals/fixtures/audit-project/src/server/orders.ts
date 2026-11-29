import { pool } from "./db";
import { ApiError } from "./errors";

export async function listOrders(companyId: string) {
  const { rows: orders } = await pool.query("SELECT * FROM orders WHERE company_id = $1 ORDER BY created_at DESC, id", [companyId]);
  for (const order of orders) {
    const { rows } = await pool.query("SELECT * FROM order_lines WHERE order_id = $1", [order.id]);
    order.lines = rows;
  }
  return orders;
}

export function notFound() {
  return new ApiError(404, "NO_ENCONTRADO", "La orden no existe o no tienes acceso.");
}
