import { describe, expect, it } from "vitest";
import { initials } from "./initials.ts";

describe("initials", () => {
  it.each([
    ["GitHub", "G"],
    ["Hacker News", "HN"],
    ["the new york times", "TN"],
    ["  spaced   out  ", "SO"],
    ["école", "É"],
    ["🎵 Music", "🎵M"],
    ["", ""],
  ])("%s → %s", (name, expected) => {
    expect(initials(name)).toBe(expected);
  });
});
