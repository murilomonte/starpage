/**
 * Up to two letters standing for a name: the first letters of the first two
 * words, or the first letter of a single word (e.g. "Hacker News" → "HN",
 * "GitHub" → "G").
 */
export function initials(name: string): string {
  const words = name.trim().split(/\s+/).filter(Boolean);
  return words
    .slice(0, 2)
    .map((word) => [...word][0] ?? "")
    .join("")
    .toLocaleUpperCase();
}
