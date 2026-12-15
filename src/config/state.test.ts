import { describe, expect, it } from "vitest";
import type { FetchResult } from "./load.ts";
import { parseConfigText } from "./parse.ts";
import type { Config } from "./schema.ts";
import {
  initialState as initialStateOf,
  settle as settleWith,
  type FileState,
} from "./state.ts";

type ConfigState = FileState<Config>;

function initialState(cachedText: string | undefined): ConfigState {
  return initialStateOf(cachedText, parseConfigText);
}

function settle(current: ConfigState, fetched: FetchResult): ConfigState {
  return settleWith(current, fetched, parseConfigText);
}

const valid = "title: Cached\n";
const newer = "title: Newer\n";
const invalid = "shortcuts:\n  - name: X\n    url: javascript:alert(1)\n";
const networkError: FetchResult = {
  ok: false,
  error: { path: "", message: "Could not load config.yaml: network error" },
};

function fetched(text: string): FetchResult {
  return { ok: true, text };
}

function title(state: ConfigState): string | undefined {
  return state.status === "ready" ? state.value.title : undefined;
}

describe("initialState", () => {
  it("waits for the network without a cache", () => {
    expect(initialState(undefined)).toEqual({ status: "loading" });
  });

  it("renders a valid cached config", () => {
    expect(title(initialState(valid))).toBe("Cached");
  });

  it("ignores a cached config the schema no longer accepts", () => {
    expect(initialState(invalid)).toEqual({ status: "loading" });
  });
});

describe("settle", () => {
  const cached = initialState(valid);
  const loading: ConfigState = { status: "loading" };

  it("replaces the cached config with a valid new one", () => {
    const next = settle(cached, fetched(newer));
    expect(title(next)).toBe("Newer");
    expect(next).toMatchObject({ text: newer });
  });

  it("keeps the same state when the config did not change", () => {
    expect(settle(cached, fetched(valid))).toBe(cached);
  });

  it("keeps the cached config and warns when the new one is invalid", () => {
    const next = settle(cached, fetched(invalid));
    expect(title(next)).toBe("Cached");
    expect(next).toMatchObject({
      text: valid,
      warnings: [{ path: "shortcuts[0].url" }],
    });
  });

  it("drops the warnings once a valid config arrives", () => {
    const warned = settle(cached, fetched(invalid));
    expect(settle(warned, fetched(newer))).not.toHaveProperty("warnings");
  });

  it("keeps the cached config without warning when the request fails", () => {
    expect(settle(cached, networkError)).toBe(cached);
  });

  it("shows the errors of an invalid config without a cache", () => {
    const next = settle(loading, fetched(invalid));
    expect(next).toMatchObject({
      status: "error",
      errors: [{ path: "shortcuts[0].url" }],
    });
  });

  it("shows the request error without a cache", () => {
    expect(settle(loading, networkError)).toEqual({
      status: "error",
      errors: [networkError.error],
    });
  });
});
