import { describe, expect, it } from "vitest";
import {
  formatDate,
  formatTime,
  isValidTimeFormat,
  showsSeconds,
} from "./format.ts";

const evening = new Date(2026, 11, 10, 23, 9, 5);
const morning = new Date(2026, 11, 10, 9, 5, 0);
const midnight = new Date(2026, 11, 10, 0, 30, 0);

describe("formatTime", () => {
  it.each([
    ["HH:mm", evening, "23:09"],
    ["HH:mm", morning, "09:05"],
    ["H:mm", morning, "9:05"],
    ["HH:mm:ss", evening, "23:09:05"],
    ["hh:mm a", evening, "11:09 PM"],
    ["h:mm a", morning, "9:05 AM"],
    ["h:mm", midnight, "12:30"],
    ["HH.mm", evening, "23.09"],
  ])("formats %s", (format, date, expected) => {
    expect(formatTime(date, format, "en-US")).toBe(expected);
  });
});

describe("formatDate", () => {
  it("formats weekday, day and month in the locale", () => {
    expect(formatDate(evening, "en-US")).toBe("Thursday, December 10");
  });

  it("capitalizes the first letter", () => {
    expect(formatDate(evening, "pt-BR")).toBe("Quinta-feira, 10 de dezembro");
  });
});

describe("isValidTimeFormat", () => {
  it.each(["HH:mm", "hh:mm a", "H:mm:ss", "HH.mm", "HH - mm"])(
    "accepts %s",
    (format) => expect(isValidTimeFormat(format)).toBe(true),
  );

  it.each(["HH:MM", "YYYY", "HH:mm tt", "hours"])("rejects %s", (format) =>
    expect(isValidTimeFormat(format)).toBe(false),
  );
});

describe("showsSeconds", () => {
  it("detects the seconds token", () => {
    expect(showsSeconds("HH:mm:ss")).toBe(true);
    expect(showsSeconds("HH:mm")).toBe(false);
  });
});
