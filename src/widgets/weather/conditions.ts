/** Icons used for the weather conditions. */
export type WeatherIcon =
  | "sun"
  | "moon"
  | "cloud-sun"
  | "cloud-moon"
  | "cloud"
  | "cloud-fog"
  | "cloud-drizzle"
  | "cloud-rain"
  | "cloud-snow"
  | "cloud-lightning";

/** A weather condition as shown in the widget. */
export interface WeatherCondition {
  description: string;
  icon: WeatherIcon;
}

interface ConditionEntry {
  description: string;
  day: WeatherIcon;
  night: WeatherIcon;
}

function same(description: string, icon: WeatherIcon): ConditionEntry {
  return { description, day: icon, night: icon };
}

/** WMO weather interpretation codes, as returned by Open-Meteo. */
const CONDITIONS: Record<number, ConditionEntry> = {
  0: { description: "Clear", day: "sun", night: "moon" },
  1: { description: "Mostly clear", day: "sun", night: "moon" },
  2: { description: "Partly cloudy", day: "cloud-sun", night: "cloud-moon" },
  3: same("Overcast", "cloud"),
  45: same("Fog", "cloud-fog"),
  48: same("Fog", "cloud-fog"),
  51: same("Light drizzle", "cloud-drizzle"),
  53: same("Drizzle", "cloud-drizzle"),
  55: same("Heavy drizzle", "cloud-drizzle"),
  56: same("Freezing drizzle", "cloud-drizzle"),
  57: same("Freezing drizzle", "cloud-drizzle"),
  61: same("Light rain", "cloud-rain"),
  63: same("Rain", "cloud-rain"),
  65: same("Heavy rain", "cloud-rain"),
  66: same("Freezing rain", "cloud-rain"),
  67: same("Freezing rain", "cloud-rain"),
  71: same("Light snow", "cloud-snow"),
  73: same("Snow", "cloud-snow"),
  75: same("Heavy snow", "cloud-snow"),
  77: same("Snow grains", "cloud-snow"),
  80: same("Light showers", "cloud-rain"),
  81: same("Showers", "cloud-rain"),
  82: same("Heavy showers", "cloud-rain"),
  85: same("Snow showers", "cloud-snow"),
  86: same("Heavy snow showers", "cloud-snow"),
  95: same("Thunderstorm", "cloud-lightning"),
  96: same("Thunderstorm with hail", "cloud-lightning"),
  99: same("Thunderstorm with hail", "cloud-lightning"),
};

const UNKNOWN = same("Unknown", "cloud");

/** Description and icon of a WMO weather code, by day or by night. */
export function weatherCondition(
  code: number,
  isDay: boolean,
): WeatherCondition {
  const entry = CONDITIONS[code] ?? UNKNOWN;
  return {
    description: entry.description,
    icon: isDay ? entry.day : entry.night,
  };
}
