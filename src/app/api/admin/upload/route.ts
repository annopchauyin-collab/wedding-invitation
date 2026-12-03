import crypto from "crypto";
import fs from "fs";
import path from "path";
import { NextRequest, NextResponse } from "next/server";
import sharp from "sharp";
import { isAdminAuthenticated } from "@/lib/auth";
import { getUploadsDir } from "@/lib/db";

export const dynamic = "force-dynamic";

const MAX_IMAGE_BYTES = 18 * 1024 * 1024; // 18MB
const MAX_AUDIO_BYTES = 10 * 1024 * 1024; // 10MB

const ALLOWED_IMAGE_TYPES = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/avif",
  "image/heic",
  "image/heif",
]);

const ALLOWED_AUDIO_EXT: Record<string, string> = {
  "audio/mpeg": ".mp3",
  "audio/mp3": ".mp3",
  "audio/ogg": ".ogg",
  "audio/mp4": ".m4a",
  "audio/x-m4a": ".m4a",
  "audio/wav": ".wav",
};

interface UploadedBlob {
  name?: string;
  type?: string;
  arrayBuffer: () => Promise<ArrayBuffer>;
}

export async function POST(request: NextRequest) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const formData = await request.formData();
    const rawFile = formData.get("file");
    const kind = String(formData.get("kind") || "image"); // "image" | "og" | "audio"

    if (
      !rawFile ||
      typeof rawFile === "string" ||
      typeof (rawFile as UploadedBlob).arrayBuffer !== "function"
    ) {
      return NextResponse.json(
        { error: "ไม่พบไฟล์ที่อัปโหลด" },
        { status: 400 }
      );
    }

    const file = rawFile as UploadedBlob;
    const fileType = file.type || "";
    const fileName = file.name || "upload";

    const uploadsDir = getUploadsDir();
    const randomId = `${Date.now()}-${crypto.randomBytes(5).toString("hex")}`;
    const arrayBuffer = await file.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);

    if (kind === "audio") {
      if (buffer.length > MAX_AUDIO_BYTES) {
        return NextResponse.json(
          { error: "ไฟล์เสียงต้องมีขนาดไม่เกิน 10MB" },
          { status: 400 }
        );
      }
      const ext =
        ALLOWED_AUDIO_EXT[fileType] ||
        ([".mp3", ".ogg", ".m4a", ".wav"].includes(
          path.extname(fileName).toLowerCase()
        )
          ? path.extname(fileName).toLowerCase()
          : "");
      if (!ext) {
        return NextResponse.json(
          { error: "รองรับเฉพาะไฟล์เสียง MP3, OGG, M4A หรือ WAV" },
          { status: 400 }
        );
      }
      const filename = `bgm-${randomId}${ext}`;
      fs.writeFileSync(path.join(uploadsDir, filename), buffer);
      return NextResponse.json({
        url: `/api/uploads/${filename}`,
        filename,
        size: buffer.length,
      });
    }

    if (buffer.length > MAX_IMAGE_BYTES) {
      return NextResponse.json(
        { error: "ไฟล์รูปภาพต้องมีขนาดไม่เกิน 18MB" },
        { status: 400 }
      );
    }

    if (fileType && !ALLOWED_IMAGE_TYPES.has(fileType)) {
      return NextResponse.json(
        { error: "รองรับเฉพาะไฟล์รูปภาพ JPG, PNG, WebP หรือ AVIF" },
        { status: 400 }
      );
    }

    const isOg = kind === "og";
    const filename = `${isOg ? "og" : "photo"}-${randomId}.webp`;
    const outPath = path.join(uploadsDir, filename);

    let pipeline = sharp(buffer).rotate();
    if (isOg) {
      pipeline = pipeline.resize(1200, 630, {
        fit: "cover",
        position: "attention",
      });
    } else {
      pipeline = pipeline.resize(1600, 1600, {
        fit: "inside",
        withoutEnlargement: true,
      });
    }

    const optimized = await pipeline.webp({ quality: 82 }).toBuffer();
    fs.writeFileSync(outPath, optimized);

    return NextResponse.json({
      url: `/api/uploads/${filename}`,
      filename,
      size: optimized.length,
    });
  } catch (err) {
    console.error("POST /api/admin/upload error:", err);
    return NextResponse.json(
      { error: "อัปโหลดไฟล์ไม่สำเร็จ กรุณาตรวจสอบประเภทไฟล์" },
      { status: 500 }
    );
  }
}
