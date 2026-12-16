/**
 * Temperature rounded to a whole degree, e.g. "31°". The unit is left out:
 * it is set once in the config.
 */
export function formatTemperature(
  temperature: number,
  locale?: string,
): string {
  const degrees = new Intl.NumberFormat(locale, {
    maximumFractionDigits: 0,
  }).format(Math.round(temperature) || 0);
  return `${degrees}°`;
}

/** When the weather was fetched: the time alone if it was today. */
export function formatFetchedAt(
  fetchedAt: number,
  now: number,
  locale?: string,
): string {
  const fetched = new Date(fetchedAt);
  const today = fetched.toDateString() === new Date(now).toDateString();
  return new Intl.DateTimeFormat(locale, {
    ...(today ? {} : { month: "short", day: "numeric" }),
    hour: "numeric",
    minute: "2-digit",
  }).format(fetched);
}
