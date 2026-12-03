import { NextRequest, NextResponse } from "next/server";
import { desc, eq, sql } from "drizzle-orm";
import { z } from "zod";
import { getDb } from "@/lib/db";
import { wishes } from "@/lib/schema";
import { checkRateLimit, getClientIpHash } from "@/lib/rateLimit";

export const dynamic = "force-dynamic";

const createWishSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, "กรุณาระบุชื่อของคุณ")
    .max(80, "ชื่อต้องไม่เกิน 80 ตัวอักษร"),
  relation: z
    .string()
    .trim()
    .min(1)
    .max(60)
    .default("แขกผู้มีเกียรติ"),
  message: z
    .string()
    .trim()
    .min(2, "กรุณาเขียนคำอวยพรอย่างน้อย 2 ตัวอักษร")
    .max(600, "คำอวยพรต้องไม่เกิน 600 ตัวอักษร"),
  website: z.string().optional(), // Honeypot field
});

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const limit = Math.min(50, Math.max(1, Number(searchParams.get("limit")) || 12));
    const offset = Math.max(0, Number(searchParams.get("offset")) || 0);

    const db = getDb();

    const rows = db
      .select({
        id: wishes.id,
        name: wishes.name,
        relation: wishes.relation,
        message: wishes.message,
        status: wishes.status,
        createdAt: wishes.createdAt,
      })
      .from(wishes)
      .where(eq(wishes.status, "published"))
      .orderBy(desc(wishes.id))
      .limit(limit)
      .offset(offset)
      .all();

    const countRow = db
      .select({ total: sql<number>`count(*)` })
      .from(wishes)
      .where(eq(wishes.status, "published"))
      .get();

    const total = countRow?.total ?? 0;

    return NextResponse.json({
      items: rows,
      total,
      hasMore: offset + rows.length < total,
    });
  } catch (err) {
    console.error("GET /api/wishes error:", err);
    return NextResponse.json(
      { error: "ไม่สามารถโหลดคำอวยพรได้ในขณะนี้" },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const parsed = createWishSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "ข้อมูลไม่ถูกต้อง" },
        { status: 400 }
      );
    }

    // Honeypot trap for bots: pretend success silently
    if (parsed.data.website && parsed.data.website.trim().length > 0) {
      return NextResponse.json({ ok: true, id: 0 }, { status: 201 });
    }

    const ipHash = getClientIpHash(request);
    const rate = checkRateLimit(`wish:${ipHash}`, 5, 10 * 60 * 1000);
    if (!rate.allowed) {
      return NextResponse.json(
        {
          error: `ส่งคำอวยพรบ่อยเกินไป กรุณารอสักครู่ (${rate.retryAfterSec} วินาที)`,
        },
        { status: 429 }
      );
    }

    const db = getDb();
    const now = new Date().toISOString();

    const inserted = db
      .insert(wishes)
      .values({
        name: parsed.data.name,
        relation: parsed.data.relation,
        message: parsed.data.message,
        status: "published",
        ipHash,
        createdAt: now,
      })
      .returning({
        id: wishes.id,
        name: wishes.name,
        relation: wishes.relation,
        message: wishes.message,
        status: wishes.status,
        createdAt: wishes.createdAt,
      })
      .get();

    return NextResponse.json({ item: inserted }, { status: 201 });
  } catch (err) {
    console.error("POST /api/wishes error:", err);
    return NextResponse.json(
      { error: "ไม่สามารถบันทึกคำอวยพรได้ กรุณาลองใหม่อีกครั้ง" },
      { status: 500 }
    );
  }
}
