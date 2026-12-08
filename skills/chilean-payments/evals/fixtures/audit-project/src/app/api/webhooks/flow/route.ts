import { NextResponse } from "next/server";
import { db } from "@/lib/db";

// urlConfirmation de Flow
export async function POST(req: Request) {
  const form = await req.formData();
  const token = String(form.get("token"));

  const { rows } = await db.query("SELECT id FROM orders WHERE flow_token = $1", [token]);
  if (rows.length === 0) return NextResponse.json({ ok: false }, { status: 404 });

  await db.query("UPDATE orders SET status = 'paid' WHERE id = $1", [rows[0].id]);
  await sendReceiptEmail(rows[0].id);

  return NextResponse.json({ ok: true });
}

async function sendReceiptEmail(orderId: string) {
  console.log("recibo enviado", orderId);
}
