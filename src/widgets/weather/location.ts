import { z } from "zod";
import {
  readCachedText,
  removeCachedText,
  writeCachedText,
} from "../../config/cache.ts";
import type { Config } from "../../config/schema.ts";
import { roundCoordinate, type Coordinates } from "./forecast.ts";

/** Name of the browser location in the cache. */
export const LOCATION_CACHE_NAME = "location";

/** The place the weather is shown for. */
export interface WeatherLocation extends Coordinates {
  /** Name from the config. The browser location has none. */
  name?: string;
  source: "browser" | "fallback";
}

/** Why the browser did not provide a location. */
export type LocationFailure = "denied" | "unavailable";

export class LocationRequestError extends Error {
  constructor(readonly reason: LocationFailure) {
    super(
      reason === "denied"
        ? "Location permission was denied"
        : "Location is unavailable",
    );
    this.name = "LocationRequestError";
  }
}

type Storage = Parameters<typeof writeCachedText>[2];

const storedLocationSchema = z.object({
  latitude: z.number().min(-90).max(90),
  longitude: z.number().min(-180).max(180),
});

/** The browser location saved on a previous visit, if any. */
export function readBrowserLocation(
  storage?: Storage,
): Coordinates | undefined {
  const text = readCachedText(LOCATION_CACHE_NAME, storage);
  if (text === undefined) return undefined;
  try {
    const result = storedLocationSchema.safeParse(JSON.parse(text));
    return result.success ? result.data : undefined;
  } catch {
    return undefined;
  }
}

/**
 * Saves the browser location, rounded to about 1 km, and returns what was
 * saved. It is kept only in this browser, never in config.yaml.
 */
export function saveBrowserLocation(
  coordinates: Coordinates,
  storage?: Storage,
): Coordinates {
  const rounded = {
    latitude: roundCoordinate(coordinates.latitude),
    longitude: roundCoordinate(coordinates.longitude),
  };
  writeCachedText(LOCATION_CACHE_NAME, JSON.stringify(rounded), storage);
  return rounded;
}

/** Removes the saved browser location. */
export function forgetBrowserLocation(
  storage?: Parameters<typeof removeCachedText>[1],
): void {
  removeCachedText(LOCATION_CACHE_NAME, storage);
}

/**
 * The location to show the weather for: the browser location, then the
 * fallback from the config. Undefined when there is neither.
 */
export function resolveLocation(
  browser: Coordinates | undefined,
  fallback: Config["weather"]["fallback"],
): WeatherLocation | undefined {
  if (browser) return { ...browser, source: "browser" };
  if (fallback) return { ...fallback, source: "fallback" };
  return undefined;
}

/**
 * Asks the browser for its location. A coarse position is enough for the
 * weather, so high accuracy is not requested and a recent one is reused.
 */
export function requestBrowserLocation(
  geolocation: Geolocation | undefined = globalThis.navigator?.geolocation,
): Promise<Coordinates> {
  return new Promise((resolve, reject) => {
    if (!geolocation) {
      reject(new LocationRequestError("unavailable"));
      return;
    }
    geolocation.getCurrentPosition(
      ({ coords }) =>
        resolve({ latitude: coords.latitude, longitude: coords.longitude }),
      (error) =>
        reject(
          new LocationRequestError(
            error.code === error.PERMISSION_DENIED ? "denied" : "unavailable",
          ),
        ),
      { enableHighAccuracy: false, timeout: 10_000, maximumAge: 30 * 60_000 },
    );
  });
}

/**
 * The state of the location permission, or undefined when the browser
 * cannot tell without asking.
 */
export async function locationPermission(
  permissions: Permissions | undefined = globalThis.navigator?.permissions,
): Promise<PermissionState | undefined> {
  try {
    const status = await permissions?.query({ name: "geolocation" });
    return status?.state;
  } catch {
    return undefined;
  }
}
