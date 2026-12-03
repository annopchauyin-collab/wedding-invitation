import { NextResponse } from "next/server";
import { desc } from "drizzle-orm";
import { isAdminAuthenticated } from "@/lib/auth";
import { getDb } from "@/lib/db";
import { rsvps } from "@/lib/schema";

export const dynamic = "force-dynamic";

export async function GET() {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const db = getDb();
  const rows = db
    .select({
      id: rsvps.id,
      name: rsvps.name,
      side: rsvps.side,
      attending: rsvps.attending,
      guestCount: rsvps.guestCount,
      dietaryNotes: rsvps.dietaryNotes,
      createdAt: rsvps.createdAt,
    })
    .from(rsvps)
    .orderBy(desc(rsvps.id))
    .all();

  const summary = rows.reduce(
    (acc, r) => {
      acc.totalResponses += 1;
      if (r.attending) {
        acc.attendingResponses += 1;
        acc.totalGuests += r.guestCount;
        if (r.side === "bride") acc.brideGuests += r.guestCount;
        else if (r.side === "groom") acc.groomGuests += r.guestCount;
        else acc.bothGuests += r.guestCount;
      } else {
        acc.declinedResponses += 1;
      }
      return acc;
    },
    {
      totalResponses: 0,
      attendingResponses: 0,
      declinedResponses: 0,
      totalGuests: 0,
      brideGuests: 0,
      groomGuests: 0,
      bothGuests: 0,
    }
  );

  return NextResponse.json({ items: rows, summary });
}
