import { describe, expect, it } from "vitest";
import { cacheKey } from "../../config/cache.ts";
import {
  loadWeather,
  readCachedWeather,
  WEATHER_CACHE_NAME,
  WEATHER_MAX_AGE,
  writeCachedWeather,
} from "./cache.ts";

const place = { latitude: -5.08921, longitude: -42.80165 };
const sunny = { temperature: 31.4, code: 0, isDay: true };
const rainy = { temperature: 24, code: 63, isDay: true };
const start = Date.UTC(2026, 11, 16, 15);

function memoryStorage() {
  const items = new Map<string, string>();
  return {
    items,
    getItem: (key: string) => items.get(key) ?? null,
    setItem: (key: string, value: string) => void items.set(key, value),
  };
}

function weatherFetch(weather: typeof sunny) {
  let calls = 0;
  const fetcher: typeof fetch = async () => {
    calls += 1;
    return Response.json({
      current: {
        temperature_2m: weather.temperature,
        weather_code: weather.code,
        is_day: weather.isDay ? 1 : 0,
      },
    });
  };
  return { fetcher, calls: () => calls };
}

const failingFetch: typeof fetch = async () => {
  throw new TypeError("Failed to fetch");
};

describe("readCachedWeather", () => {
  it("returns weather saved for the same place and units", () => {
    const storage = memoryStorage();
    writeCachedWeather(place, "metric", sunny, start, storage);
    expect(readCachedWeather(place, "metric", storage)).toMatchObject({
      fetchedAt: start,
      weather: sunny,
    });
  });

  it("matches places within the rounding used in requests", () => {
    const storage = memoryStorage();
    writeCachedWeather(place, "metric", sunny, start, storage);
    const nearby = { latitude: -5.0912, longitude: -42.7988 };
    expect(readCachedWeather(nearby, "metric", storage)).toBeDefined();
  });

  it("ignores weather for another place or other units", () => {
    const storage = memoryStorage();
    writeCachedWeather(place, "metric", sunny, start, storage);
    const lisbon = { latitude: 38.72, longitude: -9.14 };
    expect(readCachedWeather(lisbon, "metric", storage)).toBeUndefined();
    expect(readCachedWeather(place, "imperial", storage)).toBeUndefined();
  });

  it("ignores invalid cached data", () => {
    const storage = memoryStorage();
    const key = cacheKey(WEATHER_CACHE_NAME);
    storage.items.set(key, "not json");
    expect(readCachedWeather(place, "metric", storage)).toBeUndefined();
    storage.items.set(key, JSON.stringify({ weather: "sunny" }));
    expect(readCachedWeather(place, "metric", storage)).toBeUndefined();
  });
});

describe("loadWeather", () => {
  it("fetches and saves the weather when nothing is cached", async () => {
    const storage = memoryStorage();
    const { fetcher } = weatherFetch(sunny);
    const report = await loadWeather(place, "metric", {
      fetcher,
      storage,
      now: start,
    });
    expect(report).toEqual({ weather: sunny, fetchedAt: start, stale: false });
    expect(readCachedWeather(place, "metric", storage)?.weather).toEqual(sunny);
  });

  it("uses cached weather younger than 30 minutes without fetching", async () => {
    const storage = memoryStorage();
    writeCachedWeather(place, "metric", sunny, start, storage);
    const { fetcher, calls } = weatherFetch(rainy);
    const report = await loadWeather(place, "metric", {
      fetcher,
      storage,
      now: start + WEATHER_MAX_AGE - 1,
    });
    expect(report).toEqual({ weather: sunny, fetchedAt: start, stale: false });
    expect(calls()).toBe(0);
  });

  it("fetches again once the cached weather is 30 minutes old", async () => {
    const storage = memoryStorage();
    writeCachedWeather(place, "metric", sunny, start, storage);
    const { fetcher } = weatherFetch(rainy);
    const later = start + WEATHER_MAX_AGE;
    const report = await loadWeather(place, "metric", {
      fetcher,
      storage,
      now: later,
    });
    expect(report).toEqual({ weather: rainy, fetchedAt: later, stale: false });
  });

  it("returns older cached weather as stale when the fetch fails", async () => {
    const storage = memoryStorage();
    writeCachedWeather(place, "metric", sunny, start, storage);
    const report = await loadWeather(place, "metric", {
      fetcher: failingFetch,
      storage,
      now: start + 2 * WEATHER_MAX_AGE,
    });
    expect(report).toEqual({ weather: sunny, fetchedAt: start, stale: true });
  });

  it("fails when the fetch fails and nothing is cached", async () => {
    await expect(
      loadWeather(place, "metric", {
        fetcher: failingFetch,
        storage: memoryStorage(),
        now: start,
      }),
    ).rejects.toThrow("Failed to fetch");
  });
});
