import { describe, expect, it } from "vitest";
import { cacheKey } from "../../config/cache.ts";
import {
  forgetBrowserLocation,
  LOCATION_CACHE_NAME,
  LocationRequestError,
  locationPermission,
  readBrowserLocation,
  requestBrowserLocation,
  resolveLocation,
  saveBrowserLocation,
  savePlaceName,
} from "./location.ts";

const fallback = {
  name: "Teresina, Brazil",
  latitude: -5.09,
  longitude: -42.8,
};
const lisbon = { latitude: 38.72, longitude: -9.14 };

function memoryStorage() {
  const items = new Map<string, string>();
  return {
    items,
    getItem: (key: string) => items.get(key) ?? null,
    setItem: (key: string, value: string) => void items.set(key, value),
    removeItem: (key: string) => void items.delete(key),
  };
}

function geolocationWith(
  result: { latitude: number; longitude: number } | { code: number },
): Geolocation {
  return {
    getCurrentPosition(success, failure) {
      if ("code" in result) {
        failure?.({
          code: result.code,
          message: "",
          PERMISSION_DENIED: 1,
          POSITION_UNAVAILABLE: 2,
          TIMEOUT: 3,
        });
      } else {
        success({ coords: result } as GeolocationPosition);
      }
    },
  } as Geolocation;
}

function permissionsWith(query: () => Promise<{ state: PermissionState }>) {
  return { query } as unknown as Permissions;
}

describe("browser location storage", () => {
  it("saves the location rounded to about 1 km", () => {
    const storage = memoryStorage();
    const saved = saveBrowserLocation(
      { latitude: 38.72231, longitude: -9.13938 },
      storage,
    );
    expect(saved).toEqual(lisbon);
    expect(readBrowserLocation(storage)).toEqual(lisbon);
  });

  it("saves and reads the place name", () => {
    const storage = memoryStorage();
    savePlaceName(lisbon, "Lisboa", "pt", storage);
    expect(readBrowserLocation(storage)).toEqual({
      ...lisbon,
      name: "Lisboa",
      language: "pt",
    });
  });

  it("keeps the place name while the rounded location is the same", () => {
    const storage = memoryStorage();
    savePlaceName(lisbon, "Lisboa", "pt", storage);
    expect(
      saveBrowserLocation({ latitude: 38.7213, longitude: -9.1401 }, storage),
    ).toMatchObject({ name: "Lisboa", language: "pt" });
  });

  it("drops the place name when the location changes", () => {
    const storage = memoryStorage();
    savePlaceName(lisbon, "Lisboa", "pt", storage);
    const porto = { latitude: 41.15, longitude: -8.61 };
    expect(saveBrowserLocation(porto, storage)).toEqual(porto);
    expect(readBrowserLocation(storage)).toEqual(porto);
  });

  it("forgets the saved location", () => {
    const storage = memoryStorage();
    saveBrowserLocation(lisbon, storage);
    forgetBrowserLocation(storage);
    expect(readBrowserLocation(storage)).toBeUndefined();
  });

  it("ignores invalid saved data", () => {
    const storage = memoryStorage();
    const key = cacheKey(LOCATION_CACHE_NAME);
    storage.items.set(key, "{");
    expect(readBrowserLocation(storage)).toBeUndefined();
    storage.items.set(key, JSON.stringify({ latitude: 120, longitude: 0 }));
    expect(readBrowserLocation(storage)).toBeUndefined();
  });
});

describe("resolveLocation", () => {
  it("prefers the browser location", () => {
    expect(resolveLocation(lisbon, fallback)).toEqual({
      ...lisbon,
      source: "browser",
    });
  });

  it("uses the place name of the browser location", () => {
    const named = { ...lisbon, name: "Lisboa", language: "pt" };
    expect(resolveLocation(named, fallback)).toEqual({
      ...lisbon,
      name: "Lisboa",
      source: "browser",
    });
  });

  it("uses the fallback from the config without a browser location", () => {
    expect(resolveLocation(undefined, fallback)).toEqual({
      ...fallback,
      source: "fallback",
    });
  });

  it("is undefined when there is neither", () => {
    expect(resolveLocation(undefined, undefined)).toBeUndefined();
  });
});

describe("requestBrowserLocation", () => {
  it("returns the coordinates from the browser", async () => {
    await expect(
      requestBrowserLocation(geolocationWith(lisbon)),
    ).resolves.toEqual(lisbon);
  });

  it("reports a denied permission", async () => {
    const request = requestBrowserLocation(geolocationWith({ code: 1 }));
    await expect(request).rejects.toBeInstanceOf(LocationRequestError);
    await expect(request).rejects.toMatchObject({ reason: "denied" });
  });

  it("reports other failures as unavailable", async () => {
    await expect(
      requestBrowserLocation(geolocationWith({ code: 3 })),
    ).rejects.toMatchObject({ reason: "unavailable" });
  });

  it("reports a browser without geolocation as unavailable", async () => {
    await expect(requestBrowserLocation(undefined)).rejects.toMatchObject({
      reason: "unavailable",
    });
  });
});

describe("locationPermission", () => {
  it("returns the permission state", async () => {
    const permissions = permissionsWith(async () => ({ state: "granted" }));
    await expect(locationPermission(permissions)).resolves.toBe("granted");
  });

  it("is undefined when the browser cannot tell", async () => {
    await expect(locationPermission(undefined)).resolves.toBeUndefined();
    const failing = permissionsWith(async () => {
      throw new TypeError("unsupported");
    });
    await expect(locationPermission(failing)).resolves.toBeUndefined();
  });
});
