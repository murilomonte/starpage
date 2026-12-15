import {
  argbFromRgb,
  hexFromArgb,
  QuantizerCelebi,
  Score,
} from "@material/material-color-utilities";

/** Colors the quantizer reduces the image to before ranking them. */
const MAX_COLORS = 128;

/** Fixed seed of the quantizer's random start (the value Material's Java version uses). */
const RANDOM_SEED = 0x42688;

/** A small seeded pseudo-random generator (mulberry32). */
function seededRandom(seed: number): () => number {
  let state = seed;
  return () => {
    state = (state + 0x6d2b79f5) | 0;
    let value = Math.imul(state ^ (state >>> 15), 1 | state);
    value = (value + Math.imul(value ^ (value >>> 7), 61 | value)) ^ value;
    return ((value ^ (value >>> 14)) >>> 0) / 4294967296;
  };
}

/**
 * Runs `task` with `Math.random` replaced by a seeded generator. The
 * quantizer starts from random clusters, which would otherwise give a
 * slightly different color on every run.
 */
function withSeededRandom<T>(task: () => T): T {
  const random = Math.random;
  Math.random = seededRandom(RANDOM_SEED);
  try {
    return task();
  } finally {
    Math.random = random;
  }
}

/**
 * The color of an image most suitable as the source of a Material color
 * scheme, from its pixels as RGBA bytes. Transparent pixels are ignored.
 * The result is always the same for the same pixels. Works in the browser
 * and in Node, so the image can be decoded anywhere.
 */
export function sourceColorFromPixels(rgba: ArrayLike<number>): string {
  const pixels: number[] = [];
  for (let index = 0; index + 3 < rgba.length; index += 4) {
    if (rgba[index + 3] !== 255) continue;
    pixels.push(argbFromRgb(rgba[index]!, rgba[index + 1]!, rgba[index + 2]!));
  }

  const colors = withSeededRandom(() =>
    QuantizerCelebi.quantize(pixels, MAX_COLORS),
  );
  const [best] = Score.score(colors);
  return hexFromArgb(best!);
}
