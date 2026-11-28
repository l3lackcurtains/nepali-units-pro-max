/**
 * Format converted values and full unit strings.
 *
 * @example
 * formatConvertedValue(508.74012)   // "508.7401"
 * formatConvertedValue(0.000_001_5) // "0.0000015"
 * formatUnit(5.25, "ropani")        // "5.25 Ropani"
 * formatUnit(5.25, "ropani", { locale: "ne" }) // "5.25 रोपनी"
 */

import { getUnit } from "./lookup.js";

/** Trim trailing zeros from a fixed-point string with magnitude-aware precision. */
export function formatConvertedValue(value: number): string {
  if (!Number.isFinite(value)) return "";
  const abs = Math.abs(value);
  const digits =
    abs === 0 ? 0
    : abs < 0.001 ? 8
    : abs < 1 ? 6
    : abs < 1000 ? 4
    : 2;
  const fixed = value.toFixed(digits);
  if (!fixed.includes(".")) return fixed;
  return fixed.replace(/\.?0+$/u, "");
}

/** Options for `formatUnit`. */
export interface FormatUnitOptions {
  /** Locale for the unit label (default `"en"`). */
  readonly locale?: "en" | "ne";
  /** Custom precision (otherwise uses magnitude-aware default). */
  readonly precision?: number;
  /** Whether to include the unit label (default `true`). */
  readonly withLabel?: boolean;
}

/**
 * Render `value` plus a unit's display label. Resolves the unit via the
 * bilingual alias lookup so any name form works.
 *
 * Throws a `RangeError` for a non-finite value and a `TypeError` for an
 * unknown unit.
 *
 * @example
 * formatUnit(5.25, "ropani")                      // "5.25 Ropani"
 * formatUnit(5.25, "ropani", { locale: "ne" })    // "5.25 रोपनी"
 * formatUnit(1234, "m2", { withLabel: false })    // "1234"
 */
export function formatUnit(
  value: number,
  unitQuery: string,
  options: FormatUnitOptions = {},
): string {
  const { locale = "en", precision, withLabel = true } = options;
  const unit = getUnit(unitQuery);
  if (!unit) {
    throw new TypeError(`formatUnit: unknown unit "${unitQuery}"`);
  }
  if (typeof value !== "number" || !Number.isFinite(value)) {
    throw new RangeError(`formatUnit: expected a finite number, got ${value}`);
  }
  const valueStr = precision !== undefined
    ? trimTrailingZeros(value.toFixed(precision))
    : formatConvertedValue(value);
  if (!withLabel) return valueStr;
  const label = locale === "ne" && unit.labelNe ? unit.labelNe : unit.label;
  return `${valueStr} ${stripParens(label)}`;
}

function stripParens(label: string): string {
  // "Square metre (m²)" → "Square metre" — used for inline display.
  // We keep the long form for the formal label but trim symbols.
  return label.replace(/\s*\([^)]*\)\s*$/u, "");
}

function trimTrailingZeros(s: string): string {
  if (!s.includes(".")) return s;
  return s.replace(/\.?0+$/u, "");
}
