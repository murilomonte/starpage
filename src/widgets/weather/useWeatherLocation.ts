import { useCallback, useEffect, useMemo, useState } from "react";
import type { Config } from "../../config/schema.ts";
import type { Coordinates } from "./forecast.ts";
import {
  forgetBrowserLocation,
  LocationRequestError,
  locationPermission,
  readBrowserLocation,
  requestBrowserLocation,
  resolveLocation,
  saveBrowserLocation,
  type LocationFailure,
  type WeatherLocation,
} from "./location.ts";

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
 */
export function useWeatherLocation(
  fallback: Config["weather"]["fallback"],
): WeatherLocationState {
  const [browser, setBrowser] = useState<Coordinates | undefined>(() =>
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

  const request = useCallback(() => void locate(true), [locate]);
  const location = useMemo(
    () => resolveLocation(browser, fallback),
    [browser, fallback],
  );

  return { location, status, request };
}
