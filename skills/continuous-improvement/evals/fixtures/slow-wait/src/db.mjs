import { setTimeout as sleep } from "node:timers/promises";

// Doble de la BD: cada consulta cuesta un viaje de red.
export async function query(sql, params) {
  await sleep(12);
  if (sql.includes("FROM orders")) return Array.from({ length: 25 }, (_, id) => ({ id, companyId: params[0] }));
  const ids = Array.isArray(params[0]) ? params[0] : [params[0]];
  return ids.flatMap((orderId) => [{ orderId, sku: "A" }, { orderId, sku: "B" }]);
}
