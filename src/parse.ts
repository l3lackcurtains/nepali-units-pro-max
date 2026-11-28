/**
 * Single-unit input parser. Accepts ASCII or Devanagari digits, optional
 * separators, and any name form the alias lookup recognises.
 *
 * @example
 * parseUnit("5 ropani")        // { value: 5, key: "ropani" }
 * parseUnit("5.25 रोपनी")       // { value: 5.25, key: "ropani" }
 * parseUnit("१० बिघा")          // { value: 10, key: "bigha" }
 * parseUnit("1,234 m²")         // { value: 1234, key: "m2" }
 */

import { getUnit } from "./lookup.js";
import { asciifyDigits } from "./util.js";

export interface ParsedUnit {
  readonly value: number;
  readonly key: string;
}

/**
 * Try to parse a `<value> <unit>` token. Returns `null` if the input doesn't
 * cleanly split into a numeric prefix + recognised unit suffix.
 */
export function parseUnit(input: string): ParsedUnit | null {
  if (typeof input !== "string") return null;
  const cleaned = asciifyDigits(input).trim();
  if (cleaned.length === 0) return null;

  // Strip thousands separators (comma) before number parsing — Indian-grouping
  // tolerant. We don't accept embedded `_` or `'`.
  const noCommas = cleaned.replace(/,/g, "");

  // Match leading number (signed, decimal) then optional whitespace + unit name.
  const m = noCommas.match(/^([+-]?\d+(?:\.\d+)?)\s*(.+)$/);
  if (!m) return null;
  const value = Number(m[1]);
  if (!Number.isFinite(value)) return null;
  const unit = getUnit(m[2]!.trim());
  if (!unit) return null;
  return { value, key: unit.key };
}

/** Soft variant — returns `null` on any error (same as `parseUnit` here). */
export function safeParseUnit(input: string): ParsedUnit | null {
  return parseUnit(input);
}

/** True if the input is a syntactically valid `<value> <unit>` string. */
export function isValidUnitInput(input: string): boolean {
  return parseUnit(input) !== null;
}
