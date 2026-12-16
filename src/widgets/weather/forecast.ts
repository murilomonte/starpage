import { z } from "zod";
import type { Config } from "../../config/schema.ts";

export type WeatherUnits = Config["weather"]["units"];

/** A point on the map. */
export interface Coordinates {
  latitude: number;
  longitude: number;
}

/** Current weather at a location. */
export interface Weather {
  /** Temperature in the requested units. */
  temperature: number;
  /** WMO weather interpretation code. */
  code: number;
  isDay: boolean;
}

const FORECAST_URL = "https://api.open-meteo.com/v1/forecast";

/**
 * Coordinates rounded to 2 decimals (about 1 km), so the exact position
 * from the browser is never sent.
 */
export function roundCoordinate(value: number): number {
  return Math.round(value * 100) / 100;
}

/** Open-Meteo URL for the current weather at `coordinates`. */
export function forecastUrl(
  coordinates: Coordinates,
  units: WeatherUnits,
): string {
  const params = new URLSearchParams({
    latitude: String(roundCoordinate(coordinates.latitude)),
    longitude: String(roundCoordinate(coordinates.longitude)),
    current: "temperature_2m,weather_code,is_day",
    timezone: "auto",
  });
  if (units === "imperial") params.set("temperature_unit", "fahrenheit");
  return `${FORECAST_URL}?${params}`;
}

const forecastSchema = z.object({
  current: z.object({
    temperature_2m: z.number(),
    weather_code: z.number().int(),
    is_day: z.union([z.literal(0), z.literal(1)]),
  }),
});

/** Reads the current weather from an Open-Meteo response. */
export function parseForecast(data: unknown): Weather {
  const result = forecastSchema.safeParse(data);
  if (!result.success) throw new Error("Unexpected weather data");
  const { current } = result.data;
  return {
    temperature: current.temperature_2m,
    code: current.weather_code,
    isDay: current.is_day === 1,
  };
}

/** Fetches the current weather from Open-Meteo. */
export async function fetchWeather(
  coordinates: Coordinates,
  units: WeatherUnits,
  fetcher: typeof fetch = fetch,
  signal?: AbortSignal,
): Promise<Weather> {
  const response = await fetcher(forecastUrl(coordinates, units), { signal });
  if (!response.ok) {
    throw new Error(`Weather request failed (${response.status})`);
  }
  return parseForecast(await response.json());
}
