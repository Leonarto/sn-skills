import { NextResponse, type NextRequest } from "next/server";
import { allow } from "./lib/rate-limit";

export function proxy(request: NextRequest) {
  const ip = request.headers.get("x-real-ip") ?? "unknown";
  if (!allow(ip)) return new NextResponse("Too many requests", { status: 429 });
  return NextResponse.next();
}

export const config = { matcher: ["/((?!_next|.*\\..*).*)"] };
