import { PutObjectCommand, S3Client } from "@aws-sdk/client-s3";
import { randomBytes } from "node:crypto";
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";

/** Maximum accepted cover image size (5 MB), checked before upload. */
export const COVER_MAX_BYTES = 5 * 1024 * 1024;

/** PRD 4.1 Speed: uploaded images are stored at 1,200 px wide or less. */
export const COVER_MAX_WIDTH = 1200;

export type DetectedImageType = "jpeg" | "png" | "webp";

/** Confirms the real image type from the file's first bytes (magic numbers). */
export function detectImageType(buffer: Buffer): DetectedImageType | null {
  if (buffer.length < 12) return null;
  if (buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff) {
    return "jpeg";
  }
  if (
    buffer[0] === 0x89 &&
    buffer[1] === 0x50 &&
    buffer[2] === 0x4e &&
    buffer[3] === 0x47
  ) {
    return "png";
  }
  if (
    buffer.toString("ascii", 0, 4) === "RIFF" &&
    buffer.toString("ascii", 8, 12) === "WEBP"
  ) {
    return "webp";
  }
  return null;
}

/** Resizes (and auto-orients) a cover image down to 1,200 px wide as JPEG. */
export async function resizeCoverImage(buffer: Buffer): Promise<Buffer> {
  return sharp(buffer)
    .rotate()
    .resize({ width: COVER_MAX_WIDTH, withoutEnlargement: true })
    .jpeg({ quality: 80 })
    .toBuffer();
}

function randomFilename(): string {
  return `${randomBytes(16).toString("hex")}.jpg`;
}

/** Returns an S3 client for Cloudflare R2, or null when R2 isn't configured. */
function r2Client(): S3Client | null {
  const { R2_ACCOUNT_ID, R2_ACCESS_KEY_ID, R2_SECRET_ACCESS_KEY } = process.env;
  if (!R2_ACCOUNT_ID || !R2_ACCESS_KEY_ID || !R2_SECRET_ACCESS_KEY) {
    return null;
  }
  return new S3Client({
    region: "auto",
    endpoint: `https://${R2_ACCOUNT_ID}.r2.cloudflarestorage.com`,
    credentials: {
      accessKeyId: R2_ACCESS_KEY_ID,
      secretAccessKey: R2_SECRET_ACCESS_KEY,
    },
  });
}

/**
 * Stores a resized cover image in Cloudflare R2 (a public bucket, so it renders
 * on the public Kohort Page) and returns its public URL. Falls back to
 * `public/uploads/covers/` when R2 isn't configured, so the feature still works
 * locally.
 */
export async function putCoverImage(buffer: Buffer): Promise<string> {
  const client = r2Client();
  const bucket = process.env.R2_BUCKET_NAME;
  const publicBaseUrl = process.env.R2_PUBLIC_BASE_URL;

  if (client && bucket && publicBaseUrl) {
    const key = `covers/${randomFilename()}`;
    await client.send(
      new PutObjectCommand({
        Bucket: bucket,
        Key: key,
        Body: buffer,
        ContentType: "image/jpeg",
      })
    );
    return `${publicBaseUrl.replace(/\/$/, "")}/${key}`;
  }

  const filename = randomFilename();
  const dir = path.join(process.cwd(), "public", "uploads", "covers");
  await mkdir(dir, { recursive: true });
  await writeFile(path.join(dir, filename), buffer);
  return `/uploads/covers/${filename}`;
}
