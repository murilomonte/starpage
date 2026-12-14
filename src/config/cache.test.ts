import { describe, expect, it } from "vitest";
import { CACHE_KEY, readCachedConfig, writeCachedConfig } from "./cache.ts";

function memoryStorage() {
  const items = new Map<string, string>();
  return {
    getItem: (key: string) => items.get(key) ?? null,
    setItem: (key: string, value: string) => void items.set(key, value),
  };
}

const failingStorage = {
  getItem(): string | null {
    throw new Error("blocked");
  },
  setItem(): void {
    throw new Error("quota exceeded");
  },
};

describe("config cache", () => {
  it("includes the base path in the key", () => {
    expect(CACHE_KEY).toBe(`starpage:config:${import.meta.env.BASE_URL}`);
  });

  it("saves and reads the config text", () => {
    const storage = memoryStorage();
    expect(readCachedConfig(storage)).toBeUndefined();
    writeCachedConfig("title: Home\n", storage);
    expect(readCachedConfig(storage)).toBe("title: Home\n");
  });

  it("ignores storage errors", () => {
    expect(() =>
      writeCachedConfig("title: Home\n", failingStorage),
    ).not.toThrow();
    expect(readCachedConfig(failingStorage)).toBeUndefined();
  });
});
