import { NextResponse } from "next/server";
import { pingDb } from "@/lib/db";

export const dynamic = "force-dynamic";

export async function GET() {
  const dbOk = pingDb();
  if (!dbOk) {
    return NextResponse.json(
      { status: "error", db: "disconnected", timestamp: new Date().toISOString() },
      { status: 503 }
    );
  }

  return NextResponse.json({
    status: "ok",
    db: "connected",
    timestamp: new Date().toISOString(),
  });
}
