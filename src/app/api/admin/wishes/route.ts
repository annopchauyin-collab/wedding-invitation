import { NextResponse } from "next/server";
import { desc } from "drizzle-orm";
import { isAdminAuthenticated } from "@/lib/auth";
import { getDb } from "@/lib/db";
import { wishes } from "@/lib/schema";

export const dynamic = "force-dynamic";

export async function GET() {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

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
    .orderBy(desc(wishes.id))
    .all();

  return NextResponse.json({ items: rows });
}
