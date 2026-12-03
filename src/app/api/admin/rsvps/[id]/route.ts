import { NextRequest, NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { isAdminAuthenticated } from "@/lib/auth";
import { getDb } from "@/lib/db";
import { rsvps } from "@/lib/schema";

export const dynamic = "force-dynamic";

export async function DELETE(
  _request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await context.params;
  const rsvpId = Number(id);
  if (!Number.isInteger(rsvpId) || rsvpId <= 0) {
    return NextResponse.json({ error: "Invalid ID" }, { status: 400 });
  }

  const db = getDb();
  db.delete(rsvps).where(eq(rsvps.id, rsvpId)).run();

  return NextResponse.json({ ok: true, id: rsvpId });
}
