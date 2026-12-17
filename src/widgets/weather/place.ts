import { z } from "zod";
import { roundCoordinate, type Coordinates } from "./forecast.ts";

const REVERSE_GEOCODE_URL =
  "https://api.bigdatacloud.net/data/reverse-geocode-client";

/**
 * Language for place names: the language part of `locale`, or of the
 * browser language when the config sets none. "pt-BR" gives "pt".
 */
export function placeLanguage(
  locale: string | undefined,
  browserLanguage: string | undefined = globalThis.navigator?.language,
): string {
  const tag = locale ?? browserLanguage ?? "en";
  return tag.split("-")[0]?.toLowerCase() || "en";
}

/** BigDataCloud URL for the place at `coordinates`, rounded to about 1 km. */
export function placeUrl(coordinates: Coordinates, language: string): string {
  const params = new URLSearchParams({
    latitude: String(roundCoordinate(coordinates.latitude)),
    longitude: String(roundCoordinate(coordinates.longitude)),
    localityLanguage: language,
  });
  return `${REVERSE_GEOCODE_URL}?${params}`;
}

const placeSchema = z.object({
  city: z.string().optional(),
  locality: z.string().optional(),
  principalSubdivision: z.string().optional(),
});

/**
 * The place name from a BigDataCloud response: the city, then the
 * locality, then the state or region. Undefined when there is none.
 */
export function parsePlaceName(data: unknown): string | undefined {
  const result = placeSchema.safeParse(data);
  if (!result.success) throw new Error("Unexpected place data");
  const { city, locality, principalSubdivision } = result.data;
  return [city, locality, principalSubdivision]
    .map((name) => name?.trim())
    .find((name) => name);
}

/** Fetches the name of the place at `coordinates` from BigDataCloud. */
export async function fetchPlaceName(
  coordinates: Coordinates,
  language: string,
  fetcher: typeof fetch = fetch,
  signal?: AbortSignal,
): Promise<string | undefined> {
  const response = await fetcher(placeUrl(coordinates, language), { signal });
  if (!response.ok) {
    throw new Error(`Place request failed (${response.status})`);
  }
  return parsePlaceName(await response.json());
}
