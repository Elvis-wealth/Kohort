import { describe, expect, it } from "vitest";
import sharp from "sharp";
import { detectImageType, resizeCoverImage } from "./blob";

function pad(bytes: number[]): Buffer {
  const arr = [...bytes];
  while (arr.length < 12) arr.push(0);
  return Buffer.from(arr);
}

describe("F5 cover image helpers", () => {
  it("detects jpeg, png and webp by content, not extension", () => {
    expect(detectImageType(pad([0xff, 0xd8, 0xff, 0xe0]))).toBe("jpeg");
    expect(
      detectImageType(pad([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))
    ).toBe("png");
    const webp = Buffer.from("RIFFxxxxWEBP");
    expect(detectImageType(webp)).toBe("webp");
  });

  it("rejects files whose bytes do not match an image type", () => {
    // "MZ" (Windows executable) renamed as .jpg is rejected.
    expect(detectImageType(pad([0x4d, 0x5a, 0x90, 0x00]))).toBeNull();
    expect(detectImageType(Buffer.from([1, 2, 3]))).toBeNull();
  });

  it("resizes a wide image down to 1,200 px and leaves small images alone", async () => {
    const large = await sharp({
      create: {
        width: 4000,
        height: 2000,
        channels: 3,
        background: { r: 10, g: 20, b: 30 },
      },
    })
      .jpeg()
      .toBuffer();

    const resized = await resizeCoverImage(large);
    const resizedMeta = await sharp(resized).metadata();
    expect(resizedMeta.width).toBe(1200);
    expect(resizedMeta.format).toBe("jpeg");

    const small = await sharp({
      create: {
        width: 500,
        height: 250,
        channels: 3,
        background: { r: 0, g: 0, b: 0 },
      },
    })
      .jpeg()
      .toBuffer();

    const smallResized = await resizeCoverImage(small);
    const smallMeta = await sharp(smallResized).metadata();
    expect(smallMeta.width).toBe(500);
  });
});
