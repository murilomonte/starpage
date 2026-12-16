import { describe, expect, it } from "vitest";
import { fetchWeather, forecastUrl, parseForecast } from "./forecast.ts";

const place = { latitude: -5.08921, longitude: -42.80165 };

const response = {
  latitude: -5.125,
  longitude: -42.75,
  current: {
    time: "2026-12-16T15:00",
    temperature_2m: 31.4,
    weather_code: 2,
    is_day: 1,
  },
};

function jsonFetch(body: unknown, status = 200): typeof fetch {
  return async () =>
    new Response(JSON.stringify(body), {
      status,
      headers: { "Content-Type": "application/json" },
    });
}

describe("forecastUrl", () => {
  it("asks for the current weather at rounded coordinates", () => {
    const url = new URL(forecastUrl(place, "metric"));
    expect(url.origin + url.pathname).toBe(
      "https://api.open-meteo.com/v1/forecast",
    );
    expect(url.searchParams.get("latitude")).toBe("-5.09");
    expect(url.searchParams.get("longitude")).toBe("-42.8");
    expect(url.searchParams.get("current")).toBe(
      "temperature_2m,weather_code,is_day",
    );
    expect(url.searchParams.get("timezone")).toBe("auto");
    expect(url.searchParams.has("temperature_unit")).toBe(false);
  });

  it("asks for Fahrenheit with imperial units", () => {
    const url = new URL(forecastUrl(place, "imperial"));
    expect(url.searchParams.get("temperature_unit")).toBe("fahrenheit");
  });
});

describe("parseForecast", () => {
  it("reads the current weather", () => {
    expect(parseForecast(response)).toEqual({
      temperature: 31.4,
      code: 2,
      isDay: true,
    });
  });

  it("rejects unexpected data", () => {
    expect(() => parseForecast({ current: { temperature_2m: "hot" } })).toThrow(
      "Unexpected weather data",
    );
    expect(() => parseForecast(null)).toThrow();
  });
});

describe("fetchWeather", () => {
  it("returns the parsed weather", async () => {
    await expect(
      fetchWeather(place, "metric", jsonFetch(response)),
    ).resolves.toEqual({
      temperature: 31.4,
      code: 2,
      isDay: true,
    });
  });

  it("fails on an error status", async () => {
    await expect(
      fetchWeather(place, "metric", jsonFetch({ error: true }, 429)),
    ).rejects.toThrow("Weather request failed (429)");
  });
});
