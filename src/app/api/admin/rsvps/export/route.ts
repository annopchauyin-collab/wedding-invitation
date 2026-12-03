import { NextResponse } from "next/server";
import { desc } from "drizzle-orm";
import { isAdminAuthenticated } from "@/lib/auth";
import { getDb } from "@/lib/db";
import { rsvps } from "@/lib/schema";

export const dynamic = "force-dynamic";

function csvEscape(value: string | number | boolean): string {
  const str = String(value ?? "");
  if (/[",\n\r]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

const SIDE_LABELS: Record<string, string> = {
  bride: "ฝ่ายเจ้าสาว",
  groom: "ฝ่ายเจ้าบ่าว",
  both: "ทั้งสองฝ่าย",
};

export async function GET() {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const db = getDb();
  const rows = db.select().from(rsvps).orderBy(desc(rsvps.id)).all();

  const header = [
    "ID",
    "ชื่อแขก",
    "ฝ่าย",
    "สถานะ",
    "จำนวนท่าน",
    "อาหารที่แพ้ / หมายเหตุ",
    "เวลาที่ตอบรับ",
  ];

  const lines = [
    header.join(","),
    ...rows.map((r) =>
      [
        r.id,
        r.name,
        SIDE_LABELS[r.side] || r.side,
        r.attending ? "เข้าร่วมงาน" : "ไม่สะดวกมาร่วมงาน",
        r.guestCount,
        r.dietaryNotes,
        r.createdAt,
      ]
        .map(csvEscape)
        .join(",")
    ),
  ];

  // Prefix UTF-8 BOM so Microsoft Excel displays Thai characters cleanly
  const csvWithBom = "\uFEFF" + lines.join("\r\n");

  return new NextResponse(csvWithBom, {
    status: 200,
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="wedding-rsvp-${new Date()
        .toISOString()
        .slice(0, 10)}.csv"`,
    },
  });
}
