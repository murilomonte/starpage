import { useEffect, useState } from "react";
import { loadWeather, WEATHER_MAX_AGE, type WeatherReport } from "./cache.ts";
import type { Coordinates, WeatherUnits } from "./forecast.ts";

export type WeatherState =
  | { status: "loading" }
  | { status: "ready"; report: WeatherReport }
  | { status: "error" };

interface Loaded {
  key: string;
  state: WeatherState;
}

/**
 * The weather at `coordinates`, loaded again every 30 minutes while the
 * page stays open. Undefined coordinates load nothing.
 */
export function useWeather(
  coordinates: Coordinates | undefined,
  units: WeatherUnits,
): WeatherState {
  const latitude = coordinates?.latitude;
  const longitude = coordinates?.longitude;
  const key = `${latitude},${longitude},${units}`;
  const [loaded, setLoaded] = useState<Loaded>();

  useEffect(() => {
    if (latitude === undefined || longitude === undefined) return;
    let controller: AbortController | undefined;

    const load = () => {
      controller?.abort();
      const current = new AbortController();
      controller = current;
      loadWeather({ latitude, longitude }, units, { signal: current.signal })
        .then((report) =>
          setLoaded({ key, state: { status: "ready", report } }),
        )
        .catch(() => {
          if (current.signal.aborted) return;
          setLoaded((previous) =>
            previous?.key === key && previous.state.status === "ready"
              ? previous
              : { key, state: { status: "error" } },
          );
        });
    };

    load();
    const timer = window.setInterval(load, WEATHER_MAX_AGE);
    return () => {
      window.clearInterval(timer);
      controller?.abort();
    };
  }, [key, latitude, longitude, units]);

  return loaded?.key === key ? loaded.state : { status: "loading" };
}
