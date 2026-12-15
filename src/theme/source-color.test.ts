import { argbFromHex, Hct } from "@material/material-color-utilities";
import { describe, expect, it } from "vitest";
import { sourceColorFromPixels } from "./source-color.ts";

function pixels(...colors: [hex: string, count: number, alpha?: number][]) {
  const bytes: number[] = [];
  for (const [hex, count, alpha = 255] of colors) {
    const value = parseInt(hex.slice(1), 16);
    for (let index = 0; index < count; index++) {
      bytes.push(value >> 16, (value >> 8) & 0xff, value & 0xff, alpha);
    }
  }
  return Uint8Array.from(bytes);
}

/** An image with thousands of distinct colors, like a photo. */
function gradient(width: number, height: number) {
  const bytes: number[] = [];
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      bytes.push((x * 4) % 256, (y * 4) % 256, (x * y) % 256, 255);
    }
  }
  return Uint8Array.from(bytes);
}

function hue(hex: string): number {
  return Hct.fromInt(argbFromHex(hex)).hue;
}

describe("sourceColorFromPixels", () => {
  it("picks the dominant color of the image", () => {
    const source = sourceColorFromPixels(
      pixels(["#1e88e5", 900], ["#e53935", 100]),
    );
    expect(Math.abs(hue(source) - hue("#1e88e5"))).toBeLessThan(5);
  });

  it("ignores transparent pixels", () => {
    const source = sourceColorFromPixels(
      pixels(["#e53935", 900, 0], ["#1e88e5", 100]),
    );
    expect(Math.abs(hue(source) - hue("#1e88e5"))).toBeLessThan(5);
  });

  it("gives the same color for the same pixels on every run", () => {
    const image = gradient(64, 64);
    const first = sourceColorFromPixels(image);
    for (let run = 0; run < 5; run++) {
      expect(sourceColorFromPixels(image)).toBe(first);
    }
  });

  it("restores Math.random afterwards", () => {
    const random = Math.random;
    sourceColorFromPixels(pixels(["#1e88e5", 10]));
    expect(Math.random).toBe(random);
  });

  it("returns a fallback color for an image without usable colors", () => {
    expect(sourceColorFromPixels(pixels(["#808080", 100]))).toMatch(
      /^#[0-9a-f]{6}$/,
    );
  });
});
