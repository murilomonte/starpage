import { describe, expect, it } from "vitest";
import {
  cacheKey,
  readCachedText,
  removeCachedText,
  writeCachedText,
} from "./cache.ts";

function memoryStorage() {
  const items = new Map<string, string>();
  return {
    getItem: (key: string) => items.get(key) ?? null,
    setItem: (key: string, value: string) => void items.set(key, value),
    removeItem: (key: string) => void items.delete(key),
  };
}

const failingStorage = {
  getItem(): string | null {
    throw new Error("blocked");
  },
  setItem(): void {
    throw new Error("quota exceeded");
  },
  removeItem(): void {
    throw new Error("blocked");
  },
};

describe("file cache", () => {
  it("includes the base path in the key", () => {
    expect(cacheKey("config")).toBe(
      `starpage:config:${import.meta.env.BASE_URL}`,
    );
  });

  it("saves and reads the text of each file", () => {
    const storage = memoryStorage();
    expect(readCachedText("config", storage)).toBeUndefined();
    writeCachedText("config", "title: Home\n", storage);
    writeCachedText("colors", "light: {}\n", storage);
    expect(readCachedText("config", storage)).toBe("title: Home\n");
    expect(readCachedText("colors", storage)).toBe("light: {}\n");
  });

  it("ignores storage errors", () => {
    expect(() =>
      writeCachedText("config", "title: Home\n", failingStorage),
    ).not.toThrow();
    expect(readCachedText("config", failingStorage)).toBeUndefined();
  });

  it("removes a saved file", () => {
    const storage = memoryStorage();
    writeCachedText("config", "title: Home", storage);
    removeCachedText("config", storage);
    expect(readCachedText("config", storage)).toBeUndefined();
  });

  it("ignores errors when removing", () => {
    expect(() => removeCachedText("config", failingStorage)).not.toThrow();
  });
});
