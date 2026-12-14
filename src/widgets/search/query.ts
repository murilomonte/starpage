import type { Config } from "../../config/schema.ts";

export type SearchEngine = Config["search"]["engines"][number];

/**
 * Engines matching an `@` prefix being typed (e.g. `@wi`), by key or name.
 * Returns `null` when the text is not an engine prefix, so no suggestions
 * should be shown.
 */
export function suggestEngines(
  text: string,
  engines: SearchEngine[],
): SearchEngine[] | null {
  const match = /^@(\S*)$/.exec(text);
  if (!match) return null;
  const typed = (match[1] ?? "").toLowerCase();
  return engines.filter(
    (engine) =>
      engine.key.startsWith(typed) ||
      engine.name.toLowerCase().startsWith(typed),
  );
}

/**
 * The engine and terms of a search. Text like `@g cats` picks the engine with
 * key `g`; otherwise the given engine is used.
 */
export function parseSearch(
  text: string,
  engines: SearchEngine[],
  engine: SearchEngine,
): { engine: SearchEngine; query: string } {
  const match = /^@(\S+)\s+(.*)$/s.exec(text);
  const picked = match && engines.find((item) => item.key === match[1]);
  if (picked && match) return { engine: picked, query: match[2]?.trim() ?? "" };
  return { engine, query: text.trim() };
}

/** The URL of a search, with the terms encoded in place of `{query}`. */
export function searchUrl(engine: SearchEngine, query: string): string {
  return engine.url.replaceAll("{query}", encodeURIComponent(query));
}
