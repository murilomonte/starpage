const TOKEN_PATTERN = /HH|H|hh|h|mm|ss|a|[^A-Za-z]+|[A-Za-z]/g;

const TOKENS = new Set(["HH", "H", "hh", "h", "mm", "ss", "a"]);

/** Splits a time format like `hh:mm a` into tokens and literal text. */
function tokenize(format: string): string[] {
  return format.match(TOKEN_PATTERN) ?? [];
}

/**
 * Whether a time format uses only the supported tokens (`HH`, `H`, `hh`, `h`,
 * `mm`, `ss`, `a`) and separators that are not letters.
 */
export function isValidTimeFormat(format: string): boolean {
  return tokenize(format).every(
    (token) => TOKENS.has(token) || !/[A-Za-z]/.test(token),
  );
}

/** Whether the format shows seconds, so the clock must update every second. */
export function showsSeconds(format: string): boolean {
  return tokenize(format).includes("ss");
}

/** Formats the time of a date with the given format and locale. */
export function formatTime(
  date: Date,
  format: string,
  locale?: string,
): string {
  const hours = date.getHours();
  const hours12 = hours % 12 === 0 ? 12 : hours % 12;
  const pad = (value: number) => String(value).padStart(2, "0");

  return tokenize(format)
    .map((token) => {
      switch (token) {
        case "HH":
          return pad(hours);
        case "H":
          return String(hours);
        case "hh":
          return pad(hours12);
        case "h":
          return String(hours12);
        case "mm":
          return pad(date.getMinutes());
        case "ss":
          return pad(date.getSeconds());
        case "a":
          return dayPeriod(date, locale);
        default:
          return token;
      }
    })
    .join("");
}

/** Formats the date as weekday, day and month, e.g. "Thursday, December 10". */
export function formatDate(date: Date, locale?: string): string {
  const text = new Intl.DateTimeFormat(locale, {
    weekday: "long",
    day: "numeric",
    month: "long",
  }).format(date);
  return text.charAt(0).toLocaleUpperCase(locale) + text.slice(1);
}

function dayPeriod(date: Date, locale?: string): string {
  const parts = new Intl.DateTimeFormat(locale, {
    hour: "numeric",
    hour12: true,
  }).formatToParts(date);
  return parts.find((part) => part.type === "dayPeriod")?.value ?? "";
}
