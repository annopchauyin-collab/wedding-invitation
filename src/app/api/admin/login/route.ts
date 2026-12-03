import { NextRequest, NextResponse } from "next/server";
import {
  ADMIN_COOKIE_NAME,
  createSessionToken,
  getSessionCookieOptions,
  verifyPassword,
} from "@/lib/auth";
import { checkRateLimit, getClientIpHash } from "@/lib/rateLimit";

export const dynamic = "force-dynamic";

export async function POST(request: NextRequest) {
  try {
    const ipHash = getClientIpHash(request);
    const rate = checkRateLimit(`admin-login:${ipHash}`, 10, 15 * 60 * 1000);
    if (!rate.allowed) {
      return NextResponse.json(
        { error: `พยายามล็อกอินบ่อยเกินไป กรุณารอ ${rate.retryAfterSec} วินาที` },
        { status: 429 }
      );
    }

    const body = await request.json();
    const password = typeof body?.password === "string" ? body.password : "";

    if (!password || !verifyPassword(password)) {
      return NextResponse.json(
        { error: "รหัสผ่านไม่ถูกต้อง" },
        { status: 401 }
      );
    }

    const token = createSessionToken();
    const proto = request.headers.get("x-forwarded-proto") || "http";
    const isHttps = proto.includes("https");

    const response = NextResponse.json({ ok: true });
    response.cookies.set(
      ADMIN_COOKIE_NAME,
      token,
      getSessionCookieOptions(isHttps)
    );
    return response;
  } catch (err) {
    console.error("POST /api/admin/login error:", err);
    return NextResponse.json({ error: "เกิดข้อผิดพลาด" }, { status: 500 });
  }
}
