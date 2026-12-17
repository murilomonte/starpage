import { describe, expect, it } from "vitest";
import {
  fetchPlaceName,
  parsePlaceName,
  placeLanguage,
  placeUrl,
} from "./place.ts";

const lisbon = { latitude: 38.72231, longitude: -9.13938 };

function fetcherWith(body: unknown, status = 200) {
  const urls: string[] = [];
  const fetcher = (async (url: string) => {
    urls.push(url);
    return new Response(JSON.stringify(body), { status });
  }) as unknown as typeof fetch;
  return { fetcher, urls };
}

describe("placeLanguage", () => {
  it("uses the language part of the locale", () => {
    expect(placeLanguage("pt-BR", "en-US")).toBe("pt");
  });

  it("uses the browser language without a locale", () => {
    expect(placeLanguage(undefined, "de-DE")).toBe("de");
  });

  it("falls back to English", () => {
    expect(placeLanguage(undefined, "")).toBe("en");
  });
});

describe("placeUrl", () => {
  it("sends rounded coordinates and the language", () => {
    const url = new URL(placeUrl(lisbon, "pt"));
    expect(url.origin).toBe("https://api.bigdatacloud.net");
    expect(url.searchParams.get("latitude")).toBe("38.72");
    expect(url.searchParams.get("longitude")).toBe("-9.14");
    expect(url.searchParams.get("localityLanguage")).toBe("pt");
  });
});

describe("parsePlaceName", () => {
  it("prefers the city", () => {
    expect(
      parsePlaceName({
        city: "Lisboa",
        locality: "Arroios",
        principalSubdivision: "Lisboa",
      }),
    ).toBe("Lisboa");
  });

  it("falls back to the locality, then the region", () => {
    expect(parsePlaceName({ city: "", locality: "Arroios" })).toBe("Arroios");
    expect(
      parsePlaceName({
        city: " ",
        locality: "",
        principalSubdivision: "Ceará",
      }),
    ).toBe("Ceará");
  });

  it("is undefined when there is no name", () => {
    expect(parsePlaceName({ city: "", locality: "" })).toBeUndefined();
  });

  it("rejects unexpected data", () => {
    expect(() => parsePlaceName({ city: 1 })).toThrow();
    expect(() => parsePlaceName(null)).toThrow();
  });
});

describe("fetchPlaceName", () => {
  it("returns the name of the place", async () => {
    const { fetcher, urls } = fetcherWith({ city: "Lisboa" });
    await expect(fetchPlaceName(lisbon, "pt", fetcher)).resolves.toBe("Lisboa");
    expect(urls).toHaveLength(1);
  });

  it("fails on an error response", async () => {
    const { fetcher } = fetcherWith({}, 500);
    await expect(fetchPlaceName(lisbon, "pt", fetcher)).rejects.toThrow("500");
  });
});
