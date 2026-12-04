import fs from "fs";
import path from "path";
import Database from "better-sqlite3";
import { drizzle } from "drizzle-orm/better-sqlite3";
import { eq } from "drizzle-orm";
import * as schema from "./schema";
import { DEFAULT_WEDDING_CONFIG, INITIAL_SEED_WISHES } from "./defaultConfig";
import { DEFAULT_THEME_PALETTE } from "./theme";
import type {
  FullWeddingSettings,
  ThemePaletteConfig,
  WeddingSiteConfig,
} from "./types";

export function getDataDir(): string {
  return process.env.DATA_DIR
    ? path.resolve(process.env.DATA_DIR)
    : path.resolve(process.cwd(), "data");
}

export function getUploadsDir(): string {
  const dir = path.join(getDataDir(), "uploads");
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
  return dir;
}

const globalForDb = globalThis as unknown as {
  __weddingSqlite?: Database.Database;
  __weddingDb?: ReturnType<typeof drizzle<typeof schema>>;
};

function initSqlite(): Database.Database {
  const dataDir = getDataDir();
  if (!fs.existsSync(dataDir)) {
    fs.mkdirSync(dataDir, { recursive: true });
  }
  getUploadsDir();

  const dbPath = path.join(dataDir, "wedding.db");
  const sqlite = new Database(dbPath);

  // Production-grade SQLite pragmas for concurrency & durability
  sqlite.pragma("journal_mode = WAL");
  sqlite.pragma("synchronous = NORMAL");
  sqlite.pragma("busy_timeout = 5000");
  sqlite.pragma("foreign_keys = ON");

  sqlite.exec(`
    CREATE TABLE IF NOT EXISTS settings (
      key TEXT PRIMARY KEY,
      value TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS wishes (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      relation TEXT NOT NULL,
      message TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'published',
      ip_hash TEXT NOT NULL DEFAULT '',
      created_at TEXT NOT NULL
    );

    CREATE INDEX IF NOT EXISTS idx_wishes_status_created
      ON wishes(status, id DESC);

    CREATE TABLE IF NOT EXISTS rsvps (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      side TEXT NOT NULL DEFAULT 'both',
      attending INTEGER NOT NULL DEFAULT 1,
      guest_count INTEGER NOT NULL DEFAULT 1,
      dietary_notes TEXT NOT NULL DEFAULT '',
      ip_hash TEXT NOT NULL DEFAULT '',
      created_at TEXT NOT NULL
    );

    CREATE INDEX IF NOT EXISTS idx_rsvps_created
      ON rsvps(id DESC);
  `);

  // Seed default settings and sample wishes only on first run
  const now = new Date().toISOString();
  const hasSite = sqlite
    .prepare("SELECT 1 FROM settings WHERE key = 'site'")
    .get();
  if (!hasSite) {
    sqlite
      .prepare("INSERT INTO settings (key, value, updated_at) VALUES (?, ?, ?)")
      .run("site", JSON.stringify(DEFAULT_WEDDING_CONFIG), now);
  }

  const hasTheme = sqlite
    .prepare("SELECT 1 FROM settings WHERE key = 'theme'")
    .get();
  if (!hasTheme) {
    sqlite
      .prepare("INSERT INTO settings (key, value, updated_at) VALUES (?, ?, ?)")
      .run("theme", JSON.stringify(DEFAULT_THEME_PALETTE), now);
  }

  const wishCount = sqlite
    .prepare("SELECT COUNT(*) as count FROM wishes")
    .get() as { count: number };
  if (wishCount.count === 0) {
    const insertWish = sqlite.prepare(
      "INSERT INTO wishes (name, relation, message, status, ip_hash, created_at) VALUES (?, ?, ?, 'published', 'seed', ?)"
    );
    const seedTx = sqlite.transaction(() => {
      INITIAL_SEED_WISHES.forEach((w, idx) => {
        const ts = new Date(Date.now() - (idx + 1) * 3600 * 1000).toISOString();
        insertWish.run(w.name, w.relation, w.message, ts);
      });
    });
    seedTx();
  }

  return sqlite;
}

export function getDb() {
  if (!globalForDb.__weddingSqlite) {
    globalForDb.__weddingSqlite = initSqlite();
    globalForDb.__weddingDb = drizzle(globalForDb.__weddingSqlite, { schema });
  }
  return globalForDb.__weddingDb!;
}

export function pingDb(): boolean {
  try {
    getDb();
    const row = globalForDb.__weddingSqlite!.prepare("SELECT 1 as ok").get() as
      | { ok: number }
      | undefined;
    return row?.ok === 1;
  } catch {
    return false;
  }
}

function deepMergeSiteConfig(
  partial: Partial<WeddingSiteConfig>
): WeddingSiteConfig {
  return {
    siteEnabled:
      typeof partial.siteEnabled === "boolean"
        ? partial.siteEnabled
        : DEFAULT_WEDDING_CONFIG.siteEnabled,
    maintenanceMessage:
      partial.maintenanceMessage ?? DEFAULT_WEDDING_CONFIG.maintenanceMessage,
    couple: {
      bride: {
        ...DEFAULT_WEDDING_CONFIG.couple.bride,
        ...(partial.couple?.bride ?? {}),
      },
      groom: {
        ...DEFAULT_WEDDING_CONFIG.couple.groom,
        ...(partial.couple?.groom ?? {}),
      },
      monogram:
        partial.couple?.monogram ?? DEFAULT_WEDDING_CONFIG.couple.monogram,
      hashtag: partial.couple?.hashtag ?? DEFAULT_WEDDING_CONFIG.couple.hashtag,
    },
    date: {
      ...DEFAULT_WEDDING_CONFIG.date,
      ...(partial.date ?? {}),
    },
    theme: {
      ...DEFAULT_WEDDING_CONFIG.theme,
      ...(partial.theme ?? {}),
      swatches:
        partial.theme?.swatches && partial.theme.swatches.length > 0
          ? partial.theme.swatches
          : DEFAULT_WEDDING_CONFIG.theme.swatches,
    },
    gallery: {
      heroFeature: {
        ...DEFAULT_WEDDING_CONFIG.gallery.heroFeature,
        ...(partial.gallery?.heroFeature ?? {}),
      },
      cards:
        partial.gallery?.cards && partial.gallery.cards.length > 0
          ? partial.gallery.cards
          : DEFAULT_WEDDING_CONFIG.gallery.cards,
    },
    venue: {
      ...DEFAULT_WEDDING_CONFIG.venue,
      ...(partial.venue ?? {}),
      coordinates: {
        ...DEFAULT_WEDDING_CONFIG.venue.coordinates,
        ...(partial.venue?.coordinates ?? {}),
      },
      schedule:
        partial.venue?.schedule && partial.venue.schedule.length > 0
          ? partial.venue.schedule
          : DEFAULT_WEDDING_CONFIG.venue.schedule,
    },
    registry: {
      ...DEFAULT_WEDDING_CONFIG.registry,
      ...(partial.registry ?? {}),
    },
    media: {
      ...DEFAULT_WEDDING_CONFIG.media,
      ...(partial.media ?? {}),
    },
  };
}

export function getWeddingSettings(): FullWeddingSettings {
  const db = getDb();
  const rows = db.select().from(schema.settings).all();

  let site: WeddingSiteConfig = DEFAULT_WEDDING_CONFIG;
  let theme: ThemePaletteConfig = DEFAULT_THEME_PALETTE;

  for (const row of rows) {
    try {
      if (row.key === "site") {
        site = deepMergeSiteConfig(JSON.parse(row.value));
      } else if (row.key === "theme") {
        theme = {
          ...DEFAULT_THEME_PALETTE,
          ...JSON.parse(row.value),
        };
      }
    } catch {
      // Fallback to defaults if JSON is malformed
    }
  }

  return { site, theme };
}

function extractUploadFilenames(site: WeddingSiteConfig): Set<string> {
  const filenames = new Set<string>();
  const urls = [
    site.gallery?.heroFeature?.url,
    ...(site.gallery?.cards ?? []).map((c) => c.url),
    site.media?.ogImageUrl,
    site.media?.bgmUrl,
  ];
  for (const url of urls) {
    if (typeof url !== "string") continue;
    const match = url.match(/\/api\/uploads\/([^/?#]+)/);
    if (match?.[1]) {
      filenames.add(path.basename(match[1]));
    }
  }
  return filenames;
}

function cleanupUnusedUploads(activeFilenames: Set<string>): void {
  try {
    const uploadsDir = getUploadsDir();
    const files = fs.readdirSync(uploadsDir);
    for (const file of files) {
      if (!activeFilenames.has(file)) {
        const target = path.join(uploadsDir, file);
        try {
          if (fs.statSync(target).isFile()) {
            fs.unlinkSync(target);
          }
        } catch {
          // Ignore individual file deletion errors
        }
      }
    }
  } catch {
    // Ignore directory read errors
  }
}

export function saveWeddingSettings(
  input: Partial<FullWeddingSettings>
): FullWeddingSettings {
  const db = getDb();
  const current = getWeddingSettings();
  const now = new Date().toISOString();

  if (input.site) {
    const mergedSite = deepMergeSiteConfig(input.site);
    db.insert(schema.settings)
      .values({
        key: "site",
        value: JSON.stringify(mergedSite),
        updatedAt: now,
      })
      .onConflictDoUpdate({
        target: schema.settings.key,
        set: { value: JSON.stringify(mergedSite), updatedAt: now },
      })
      .run();
    current.site = mergedSite;

    // Remove old/discarded uploaded files that are no longer referenced in saved settings
    cleanupUnusedUploads(extractUploadFilenames(mergedSite));
  }

  if (input.theme) {
    const mergedTheme: ThemePaletteConfig = {
      ...current.theme,
      ...input.theme,
    };
    db.insert(schema.settings)
      .values({
        key: "theme",
        value: JSON.stringify(mergedTheme),
        updatedAt: now,
      })
      .onConflictDoUpdate({
        target: schema.settings.key,
        set: { value: JSON.stringify(mergedTheme), updatedAt: now },
      })
      .run();
    current.theme = mergedTheme;
  }

  return current;
}

export function getSettingRow(key: string) {
  const db = getDb();
  return db
    .select()
    .from(schema.settings)
    .where(eq(schema.settings.key, key))
    .get();
}
