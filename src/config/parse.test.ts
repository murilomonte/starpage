import { describe, expect, it } from "vitest";
import { parseConfigText } from "./parse.ts";

describe("parseConfigText", () => {
  it("parses and validates YAML", () => {
    const result = parseConfigText("title: Home\nclock:\n  showDate: false\n");
    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.config.title).toBe("Home");
      expect(result.config.clock.showDate).toBe(false);
    }
  });

  it("accepts an empty file", () => {
    expect(parseConfigText("").success).toBe(true);
    expect(parseConfigText("# only comments\n").success).toBe(true);
  });

  it("reports YAML syntax errors with their line", () => {
    const result = parseConfigText("title: Home\nlayout: [clock\nclock: {}\n");
    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.errors[0]?.line).toBe(3);
      expect(result.errors[0]?.message).not.toMatch(/at line/);
    }
  });

  it("reports duplicate keys", () => {
    const result = parseConfigText("title: A\ntitle: B\n");
    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.errors[0]?.line).toBe(2);
      expect(result.errors[0]?.message).toBe("Map keys must be unique");
    }
  });

  it("reports schema errors with their path", () => {
    const result = parseConfigText(
      "shortcuts:\n  - name: X\n    url: javascript:alert(1)\n",
    );
    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.errors[0]?.path).toBe("shortcuts[0].url");
      expect(result.errors[0]?.line).toBe(3);
    }
  });

  it("points missing fields to their closest parent", () => {
    const result = parseConfigText(
      "title: Home\nshortcuts:\n  - url: https://a.b\n",
    );
    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.errors[0]?.path).toBe("shortcuts[0].name");
      expect(result.errors[0]?.line).toBe(3);
    }
  });
});

describe("example config", () => {
  it("is valid", async () => {
    const { default: text } = await import("../../public/config.yaml?raw");
    const result = parseConfigText(text);
    expect(result).toMatchObject({ success: true });
  });
});
