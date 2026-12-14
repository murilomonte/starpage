import { describe, expect, it } from "vitest";
import { parseSearch, searchUrl, suggestEngines } from "./query.ts";

const ddg = {
  key: "ddg",
  name: "DuckDuckGo",
  url: "https://ddg.gg/?q={query}",
};
const google = {
  key: "g",
  name: "Google",
  url: "https://google.com/?q={query}",
};
const wiki = {
  key: "w",
  name: "Wikipedia",
  url: "https://wiki.org/?s={query}",
};
const engines = [ddg, google, wiki];

describe("suggestEngines", () => {
  it("lists every engine right after @", () => {
    expect(suggestEngines("@", engines)).toEqual(engines);
  });

  it("filters by key or name, ignoring case", () => {
    expect(suggestEngines("@g", engines)).toEqual([google]);
    expect(suggestEngines("@Wik", engines)).toEqual([wiki]);
    expect(suggestEngines("@duck", engines)).toEqual([ddg]);
  });

  it("returns an empty list when nothing matches", () => {
    expect(suggestEngines("@x", engines)).toEqual([]);
  });

  it("returns null when the text is not an engine prefix", () => {
    expect(suggestEngines("cats", engines)).toBeNull();
    expect(suggestEngines("@g cats", engines)).toBeNull();
    expect(suggestEngines("a@g", engines)).toBeNull();
  });
});

describe("parseSearch", () => {
  it("uses the given engine for plain text", () => {
    expect(parseSearch("  cats  ", engines, ddg)).toEqual({
      engine: ddg,
      query: "cats",
    });
  });

  it("picks the engine from an @key prefix", () => {
    expect(parseSearch("@w black holes", engines, ddg)).toEqual({
      engine: wiki,
      query: "black holes",
    });
  });

  it("keeps unknown @ prefixes as part of the query", () => {
    expect(parseSearch("@nope cats", engines, ddg)).toEqual({
      engine: ddg,
      query: "@nope cats",
    });
  });
});

describe("searchUrl", () => {
  it("encodes the query", () => {
    expect(searchUrl(google, "c++ & rust")).toBe(
      "https://google.com/?q=c%2B%2B%20%26%20rust",
    );
  });
});
