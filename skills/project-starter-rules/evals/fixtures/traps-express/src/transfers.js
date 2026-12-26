import { pool } from "./db.js";

export async function orderTransfer({ supplierId, amount }) {
  const { rows } = await pool.query("select account from suppliers where id = $1", [supplierId]);
  const response = await fetch(`${process.env.BANK_API_URL}/transfers`, {
    method: "POST",
    headers: { authorization: `Bearer ${process.env.BANK_API_KEY}`, "content-type": "application/json" },
    body: JSON.stringify({ account: rows[0].account, amount }),
  });
  return response.json();
}
