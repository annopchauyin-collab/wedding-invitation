import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getDb } from "@/lib/db";
import { rsvps } from "@/lib/schema";
import { checkRateLimit, getClientIpHash } from "@/lib/rateLimit";

export const dynamic = "force-dynamic";

const createRsvpSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, "กรุณาระบุชื่อของคุณ")
    .max(100, "ชื่อต้องไม่เกิน 100 ตัวอักษร"),
  side: z.enum(["bride", "groom", "both"]).default("both"),
  attending: z.boolean(),
  guestCount: z.number().int().min(0).max(20).default(1),
  dietaryNotes: z.string().trim().max(200).optional().default(""),
  website: z.string().optional(), // Honeypot
});

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const parsed = createRsvpSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "ข้อมูลไม่ถูกต้อง" },
        { status: 400 }
      );
    }

    if (parsed.data.website && parsed.data.website.trim().length > 0) {
      return NextResponse.json({ ok: true, id: 0 }, { status: 201 });
    }

    const ipHash = getClientIpHash(request);
    const rate = checkRateLimit(`rsvp:${ipHash}`, 5, 10 * 60 * 1000);
    if (!rate.allowed) {
      return NextResponse.json(
        {
          error: `ส่งข้อมูลบ่อยเกินไป กรุณารอสักครู่ (${rate.retryAfterSec} วินาที)`,
        },
        { status: 429 }
      );
    }

    const db = getDb();
    const now = new Date().toISOString();

    const inserted = db
      .insert(rsvps)
      .values({
        name: parsed.data.name,
        side: parsed.data.side,
        attending: parsed.data.attending,
        guestCount: parsed.data.attending ? Math.max(1, parsed.data.guestCount) : 0,
        dietaryNotes: parsed.data.dietaryNotes,
        ipHash,
        createdAt: now,
      })
      .returning({
        id: rsvps.id,
        name: rsvps.name,
        side: rsvps.side,
        attending: rsvps.attending,
        guestCount: rsvps.guestCount,
        dietaryNotes: rsvps.dietaryNotes,
        createdAt: rsvps.createdAt,
      })
      .get();

    return NextResponse.json({ item: inserted }, { status: 201 });
  } catch (err) {
    console.error("POST /api/rsvp error:", err);
    return NextResponse.json(
      { error: "ไม่สามารถบันทึกคำตอบรับได้ กรุณาลองใหม่อีกครั้ง" },
      { status: 500 }
    );
  }
}
