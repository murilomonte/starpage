import { describe, expect, it } from "vitest";
import type { Config } from "../config/schema.ts";
import { mobileOrder, placedSlots, slotPosition } from "./slots.ts";

describe("slotPosition", () => {
  it("splits the slot name into row and column", () => {
    expect(slotPosition("middle-right")).toEqual({
      row: "middle",
      column: "right",
    });
    expect(slotPosition("top-center")).toEqual({
      row: "top",
      column: "center",
    });
  });
});

describe("placedSlots", () => {
  it("returns non-empty slots in reading order", () => {
    const slots = placedSlots({
      desktop: {
        "bottom-left": ["clock", "search"],
        "top-right": ["shortcuts"],
        "middle-center": [],
      },
    });
    expect(slots.map(({ slot }) => slot)).toEqual(["top-right", "bottom-left"]);
    expect(slots[1]?.widgets).toEqual(["clock", "search"]);
  });

  it("returns nothing for an empty layout", () => {
    expect(placedSlots({ desktop: {} })).toEqual([]);
  });
});

describe("mobileOrder", () => {
  const desktop: Config["layout"]["desktop"] = {
    "bottom-left": ["clock", "search"],
    "middle-right": ["shortcuts"],
  };

  it("uses reading order when no mobile order is set", () => {
    expect(mobileOrder({ desktop })).toEqual([
      { name: "shortcuts", slot: "middle-right" },
      { name: "clock", slot: "bottom-left" },
      { name: "search", slot: "bottom-left" },
    ]);
  });

  it("follows the mobile order", () => {
    const order = mobileOrder({
      desktop,
      mobile: ["search", "shortcuts", "clock"],
    });
    expect(order.map(({ name }) => name)).toEqual([
      "search",
      "shortcuts",
      "clock",
    ]);
  });

  it("appends widgets left out of the mobile order in reading order", () => {
    const order = mobileOrder({ desktop, mobile: ["search"] });
    expect(order.map(({ name }) => name)).toEqual([
      "search",
      "shortcuts",
      "clock",
    ]);
  });
});
