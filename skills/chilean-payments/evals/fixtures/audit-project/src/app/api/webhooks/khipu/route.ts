import { NextResponse } from "next/server";
import { db } from "@/lib/db";

const KHIPU_SECRET = "f3a9c1d27b6e4c0a9d1e";

// notify_url de Khipu (API v3)
export async function POST(req: Request) {
  const body = await req.json();

  if (!req.headers.get("x-khipu-signature")) {
    return NextResponse.json({ ok: false }, { status: 400 });
  }

  await db.query(
    "INSERT INTO payments (order_id, provider, provider_payment_id, amount) VALUES ($1, 'khipu', $2, $3)",
    [body.transaction_id, body.payment_id, parseFloat(body.amount)],
  );
  await db.query("UPDATE orders SET status = 'paid' WHERE id = $1", [body.transaction_id]);

  return NextResponse.json({ ok: true });
}
