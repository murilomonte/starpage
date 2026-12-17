import { useCallback, useEffect, useMemo, useState } from "react";
import type { Config } from "../../config/schema.ts";
import {
  forgetBrowserLocation,
  LocationRequestError,
  locationPermission,
  readBrowserLocation,
  requestBrowserLocation,
  resolveLocation,
  saveBrowserLocation,
  savePlaceName,
  type BrowserLocation,
  type LocationFailure,
  type WeatherLocation,
} from "./location.ts";
import { fetchPlaceName, placeLanguage } from "./place.ts";

export type LocationStatus = "idle" | "requesting" | LocationFailure;

export interface WeatherLocationState {
  location: WeatherLocation | undefined;
  status: LocationStatus;
  /** Asks the browser for its location, showing the permission prompt if needed. */
  request: () => void;
}

/**
 * The location for the weather. The browser is asked only through `request`;
 * when permission was already granted, the location is refreshed on load
 * without a prompt, and when it was revoked, the saved one is forgotten.
 * The place name of the browser location is looked up once per location and
 * language; until then, or when the lookup fails, it has no name.
 */
export function useWeatherLocation(
  fallback: Config["weather"]["fallback"],
  locale: string | undefined,
): WeatherLocationState {
  const [browser, setBrowser] = useState<BrowserLocation | undefined>(() =>
    readBrowserLocation(),
  );
  const [status, setStatus] = useState<LocationStatus>("idle");

  const locate = useCallback(async (showProgress: boolean) => {
    if (showProgress) setStatus("requesting");
    try {
      const coordinates = await requestBrowserLocation();
      setBrowser(saveBrowserLocation(coordinates));
      setStatus("idle");
    } catch (error) {
      if (!showProgress) return;
      setStatus(
        error instanceof LocationRequestError ? error.reason : "unavailable",
      );
    }
  }, []);

  useEffect(() => {
    let active = true;
    void locationPermission().then((state) => {
      if (!active) return;
      if (state === "granted") {
        void locate(false);
      } else if (state === "denied") {
        forgetBrowserLocation();
        setBrowser(undefined);
      }
    });
    return () => {
      active = false;
    };
  }, [locate]);

  const language = placeLanguage(locale);
  const latitude = browser?.latitude;
  const longitude = browser?.longitude;
  const named = browser?.name !== undefined && browser.language === language;

  useEffect(() => {
    if (latitude === undefined || longitude === undefined || named) return;
    const controller = new AbortController();
    fetchPlaceName({ latitude, longitude }, language, fetch, controller.signal)
      .then((name) => {
        if (name === undefined) return;
        setBrowser(savePlaceName({ latitude, longitude }, name, language));
      })
      .catch(() => undefined);
    return () => controller.abort();
  }, [latitude, longitude, language, named]);

  const request = useCallback(() => void locate(true), [locate]);
  const location = useMemo(
    () => resolveLocation(browser, fallback),
    [browser, fallback],
  );

  return { location, status, request };
}
