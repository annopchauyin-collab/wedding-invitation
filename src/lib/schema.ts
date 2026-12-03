import { sqliteTable, text, integer } from "drizzle-orm/sqlite-core";

export const settings = sqliteTable("settings", {
  key: text("key").primaryKey(), // "site" | "theme"
  value: text("value").notNull(), // JSON serialized payload
  updatedAt: text("updated_at").notNull(),
});

export const wishes = sqliteTable("wishes", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  name: text("name").notNull(),
  relation: text("relation").notNull(),
  message: text("message").notNull(),
  status: text("status").notNull().default("published"), // "published" | "hidden"
  ipHash: text("ip_hash").notNull().default(""),
  createdAt: text("created_at").notNull(),
});

export const rsvps = sqliteTable("rsvps", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  name: text("name").notNull(),
  side: text("side").notNull().default("both"), // "bride" | "groom" | "both"
  attending: integer("attending", { mode: "boolean" }).notNull().default(true),
  guestCount: integer("guest_count").notNull().default(1),
  dietaryNotes: text("dietary_notes").notNull().default(""),
  ipHash: text("ip_hash").notNull().default(""),
  createdAt: text("created_at").notNull(),
});
