import type { ReactNode } from "react";
import { Icon } from "../../components/Icon.tsx";
import { useNow } from "../../hooks/useNow.ts";
import type { WidgetProps } from "../types.ts";
import { weatherCondition } from "./conditions.ts";
import { formatFetchedAt, formatTemperature } from "./format.ts";
import type { WeatherLocation } from "./location.ts";
import { useWeather } from "./useWeather.ts";
import {
  useWeatherLocation,
  type LocationStatus,
} from "./useWeatherLocation.ts";
import "./weather.css";

const LOCATION_PROBLEMS: Partial<Record<LocationStatus, string>> = {
  denied:
    "Location access is blocked. Allow it in your browser, or set weather.fallback in config.yaml.",
  unavailable:
    "Could not get your location. Try again, or set weather.fallback in config.yaml.",
};

/** Current weather at the browser location or the fallback from the config. */
export function Weather({ config }: WidgetProps) {
  const { location, status, request } = useWeatherLocation(
    config.weather.fallback,
    config.locale,
  );

  return location ? (
    <WeatherReport
      location={location}
      locationStatus={status}
      onLocate={request}
      units={config.weather.units}
      locale={config.locale}
    />
  ) : (
    <NoLocation status={status} onLocate={request} />
  );
}

interface CardProps {
  title: string;
  /** Whether the title is the place found for the browser location. */
  located?: boolean;
  subtitle: string;
  action?: ReactNode;
  children: ReactNode;
  note?: string;
}

/** The card layout: place and subtitle on top, content below. */
function WeatherCard({
  title,
  located = false,
  subtitle,
  action,
  children,
  note,
}: CardProps) {
  return (
    <section className="weather surface" aria-label="Weather">
      <header className="weather-header">
        <div className="weather-heading">
          <h2 className="weather-place">
            {located && (
              <span
                className="weather-located"
                role="img"
                aria-label="Your location:"
                title="Your location"
              >
                <Icon name="map-pin" size={14} />
              </span>
            )}
            <span className="weather-place-name">{title}</span>
          </h2>
          <p className="weather-subtitle">{subtitle}</p>
        </div>
        {action}
      </header>
      {children}
      {note && <p className="weather-note">{note}</p>}
    </section>
  );
}

interface LocateProps {
  status: LocationStatus;
  onLocate: () => void;
}

function NoLocation({ status, onLocate }: LocateProps) {
  return (
    <WeatherCard
      title="Weather"
      subtitle="No location yet"
      note={LOCATION_PROBLEMS[status]}
    >
      {status !== "denied" && (
        <button
          type="button"
          className="weather-button"
          onClick={onLocate}
          disabled={status === "requesting"}
        >
          <Icon name="map-pin" size={16} />
          {status === "requesting" ? "Locating…" : "Use my location"}
        </button>
      )}
    </WeatherCard>
  );
}

interface ReportProps {
  location: WeatherLocation;
  locationStatus: LocationStatus;
  onLocate: () => void;
  units: WidgetProps["config"]["weather"]["units"];
  locale: string | undefined;
}

function WeatherReport({
  location,
  locationStatus,
  onLocate,
  units,
  locale,
}: ReportProps) {
  const weather = useWeather(location, units);
  const now = useNow("minute");
  const fromFallback = location.source === "fallback";

  let subtitle = "Loading weather…";
  let temperature = "--°";
  let condition;
  if (weather.status === "error") {
    subtitle = "Weather unavailable";
  } else if (weather.status === "ready") {
    const { report } = weather;
    condition = weatherCondition(report.weather.code, report.weather.isDay);
    temperature = formatTemperature(report.weather.temperature, locale);
    subtitle = report.stale
      ? `Updated ${formatFetchedAt(report.fetchedAt, now.getTime(), locale)}`
      : condition.description;
  }

  const locate = fromFallback && locationStatus !== "denied" && (
    <button
      type="button"
      className="weather-locate"
      onClick={onLocate}
      disabled={locationStatus === "requesting"}
      aria-label="Use my location"
      title="Use my location"
    >
      <Icon name="map-pin" size={14} />
    </button>
  );

  return (
    <WeatherCard
      title={location.name ?? "Current location"}
      located={!fromFallback}
      subtitle={subtitle}
      action={locate}
      note={fromFallback ? LOCATION_PROBLEMS[locationStatus] : undefined}
    >
      <div className="weather-now">
        <p
          className="weather-temperature"
          aria-label={`Temperature ${temperature}`}
        >
          {temperature}
        </p>
        {condition && (
          <span
            className="weather-condition"
            role="img"
            aria-label={condition.description}
            title={condition.description}
          >
            <Icon name={condition.icon} size={16} />
          </span>
        )}
      </div>
    </WeatherCard>
  );
}
