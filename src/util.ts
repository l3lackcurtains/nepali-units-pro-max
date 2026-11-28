/**
 * Internal helpers — case/diacritic-tolerant string folding and Devanagari digit
 * normalization for input parsing.
 */

const DEV_TO_ASCII: Record<string, string> = {
  "०": "0", "१": "1", "२": "2", "३": "3", "४": "4",
  "५": "5", "६": "6", "७": "7", "८": "8", "९": "9",
};

/** Replace all Devanagari digit characters in `s` with ASCII equivalents. */
export function asciifyDigits(s: string): string {
  let out = "";
  for (const ch of s) out += DEV_TO_ASCII[ch] ?? ch;
  return out;
}

/**
 * Lowercase + strip accents and Devanagari combining marks for case-insensitive
 * matching. Used by the alias lookup so `"Ropani"`, `"ropani"`, `"रोपनी"`,
 * `"ropani."` all collide on the same canonical key.
 *
 * Devanagari nukta (़, U+093C) is dropped so that alternate spellings such as
 * `"क़ठ्ठा"` and `"कठ्ठा"` resolve to the same unit.
 */
export function fold(s: string): string {
  return s
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "") // Latin combining marks
    .replace(/[॑-॔]/g, "") // Vedic accent marks
    .replace(/़/g, "")          // Devanagari nukta
    .replace(/[‌‍]/g, "")   // ZWNJ / ZWJ
    .replace(/[.'"`,]/g, "")          // trailing punctuation: ropani., ropani'
    .trim();
}

/** Ensure a value is a finite number; throw a clear error otherwise. */
export function ensureFinite(n: number, fnName: string): number {
  if (typeof n !== "number" || !Number.isFinite(n)) {
    throw new RangeError(`${fnName}: expected a finite number, got ${n}`);
  }
  return n;
}
