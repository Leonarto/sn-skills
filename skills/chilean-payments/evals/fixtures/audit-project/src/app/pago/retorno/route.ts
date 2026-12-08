import { NextResponse } from "next/server";
import { db } from "@/lib/db";

// Flow y Khipu redirigen al comprador aquí al terminar.
export async function GET(req: Request) {
  const url = new URL(req.url);
  const orderId = url.searchParams.get("order");
  const amount = Number(url.searchParams.get("amount"));

  await db.query("UPDATE orders SET status = 'paid', paid_amount = $2 WHERE id = $1", [orderId, amount]);

  return NextResponse.redirect(new URL(`/gracias?order=${orderId}`, req.url));
}
