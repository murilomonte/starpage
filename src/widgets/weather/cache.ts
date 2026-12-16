import { z } from "zod";
import { readCachedText, writeCachedText } from "../../config/cache.ts";
import {
  fetchWeather,
  roundCoordinate,
  type Coordinates,
  type Weather,
  type WeatherUnits,
} from "./forecast.ts";

/** Name of the weather in the cache. */
export const WEATHER_CACHE_NAME = "weather";

/** How long fetched weather is used before asking Open-Meteo again. */
export const WEATHER_MAX_AGE = 30 * 60 * 1000;

type Storage = Parameters<typeof writeCachedText>[2];

const cachedWeatherSchema = z.object({
  latitude: z.number(),
  longitude: z.number(),
  units: z.enum(["metric", "imperial"]),
  /** When the weather was fetched, in milliseconds since the epoch. */
  fetchedAt: z.number(),
  weather: z.object({
    temperature: z.number(),
    code: z.number().int(),
    isDay: z.boolean(),
  }),
});

type CachedWeather = z.infer<typeof cachedWeatherSchema>;

/** Weather to show, with when it was fetched. */
export interface WeatherReport {
  weather: Weather;
  fetchedAt: number;
  /** Whether a new fetch failed and this is older data. */
  stale: boolean;
}

/**
 * The cached weather, if it was fetched for the same place (within the
 * rounding used in requests) and the same units.
 */
export function readCachedWeather(
  coordinates: Coordinates,
  units: WeatherUnits,
  storage?: Storage,
): CachedWeather | undefined {
  const text = readCachedText(WEATHER_CACHE_NAME, storage);
  if (text === undefined) return undefined;

  let data: unknown;
  try {
    data = JSON.parse(text);
  } catch {
    return undefined;
  }
  const result = cachedWeatherSchema.safeParse(data);
  if (!result.success) return undefined;

  const cached = result.data;
  const samePlace =
    cached.latitude === roundCoordinate(coordinates.latitude) &&
    cached.longitude === roundCoordinate(coordinates.longitude);
  return samePlace && cached.units === units ? cached : undefined;
}

/** Saves fetched weather. Only the last location is kept. */
export function writeCachedWeather(
  coordinates: Coordinates,
  units: WeatherUnits,
  weather: Weather,
  fetchedAt: number,
  storage?: Storage,
): void {
  const cached: CachedWeather = {
    latitude: roundCoordinate(coordinates.latitude),
    longitude: roundCoordinate(coordinates.longitude),
    units,
    fetchedAt,
    weather,
  };
  writeCachedText(WEATHER_CACHE_NAME, JSON.stringify(cached), storage);
}

interface LoadOptions {
  fetcher?: typeof fetch;
  storage?: Storage;
  signal?: AbortSignal;
  /** Current time, in milliseconds since the epoch. */
  now?: number;
}

/**
 * The weather at `coordinates`. Cached data younger than 30 minutes is used
 * without a request. Otherwise the weather is fetched and saved; when that
 * fails, older cached data is returned as stale. Throws only when there is
 * no data at all.
 */
export async function loadWeather(
  coordinates: Coordinates,
  units: WeatherUnits,
  { fetcher, storage, signal, now = Date.now() }: LoadOptions = {},
): Promise<WeatherReport> {
  const cached = readCachedWeather(coordinates, units, storage);
  if (cached && now - cached.fetchedAt < WEATHER_MAX_AGE) {
    return {
      weather: cached.weather,
      fetchedAt: cached.fetchedAt,
      stale: false,
    };
  }

  try {
    const weather = await fetchWeather(coordinates, units, fetcher, signal);
    writeCachedWeather(coordinates, units, weather, now, storage);
    return { weather, fetchedAt: now, stale: false };
  } catch (error) {
    if (signal?.aborted || !cached) throw error;
    return {
      weather: cached.weather,
      fetchedAt: cached.fetchedAt,
      stale: true,
    };
  }
}
