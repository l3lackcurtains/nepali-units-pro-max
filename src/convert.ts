/**
 * Core unit-conversion functions.
 *
 * @example
 * convertUnit(1, "area", "ropani", "m2")    // 508.74
 * convertUnit(508.74, "area", "m2", "ropani") // 1
 * convertUnit(100, "temperature", "c", "f")  // 212
 *
 * convert(1, "ropani", "m2")     // 508.74      (auto-category)
 * convert(1, "रोपनी", "वर्ग मिटर") // 508.74      (bilingual)
 *
 * ropaniToM2(2)                  // 1017.48
 * m2ToBigha(13545.26)            // 2
 */

import {
  AANA_TO_M2,
  BIGHA_TO_M2,
  DAM_TO_M2,
  DHUR_TO_M2,
  KATTHA_TO_M2,
  PAISA_TO_M2,
  ROPANI_TO_M2,
} from "./constants.js";
import { getCategoryOf, getUnit, getUnitInCategory } from "./lookup.js";
import type { UnitCategory } from "./types.js";
import { ensureFinite } from "./util.js";

/**
 * Convert a value from one unit to another within a known category.
 * Returns `NaN` if either key is unknown.
 *
 * Unit names are resolved inside the given category, so canonical keys
 * (`"m2"`) and aliases (`"वर्ग मिटर"`, `"m²"`) are both accepted.
 *
 * For temperature, conversion uses formulas (not multiplicative `toBase`).
 *
 * Results are IEEE-754 doubles with no extra rounding applied. A round trip
 * `convert(convert(x, a, b), b, a)` reproduces `x` up to floating-point noise:
 * exactly for the multiplicative units, and within ~1e-14 absolute for
 * temperature, where the ±273.15 offset cancels out small differences.
 */
export function convertUnit(
  value: number,
  category: UnitCategory,
  fromKey: string,
  toKey: string,
): number {
  if (!Number.isFinite(value)) return Number.NaN;
  const from = getUnitInCategory(fromKey, category);
  const to = getUnitInCategory(toKey, category);
  if (!from || !to) return Number.NaN;
  if (category === "temperature") {
    return convertTemperature(value, from.key, to.key);
  }
  return (value * from.toBase) / to.toBase;
}

/**
 * Auto-category convert. Resolves `from` and `to` via the bilingual alias
 * lookup; throws if they belong to different categories.
 */
export function convert(value: number, from: string, to: string): number {
  const fromCat = getCategoryOf(from);
  const toCat = getCategoryOf(to);
  if (!fromCat) {
    throw new TypeError(`convert: unknown unit "${from}"`);
  }
  if (!toCat) {
    throw new TypeError(`convert: unknown unit "${to}"`);
  }
  if (fromCat !== toCat) {
    throw new TypeError(
      `convert: cannot convert across categories (${from} is ${fromCat}, ${to} is ${toCat})`,
    );
  }
  if (!Number.isFinite(value)) return Number.NaN;
  const fromUnit = getUnit(from)!;
  const toUnit = getUnit(to)!;
  return convertUnit(value, fromCat, fromUnit.key, toUnit.key);
}

/** Internal: temperature conversion via formulas. */
function convertTemperature(value: number, from: string, to: string): number {
  if (from === to) return value;
  // Normalise to Celsius first.
  const celsius =
    from === "c" ? value
    : from === "f" ? (value - 32) * (5 / 9)
    : from === "k" ? value - 273.15
    : Number.NaN;
  if (Number.isNaN(celsius)) return Number.NaN;
  if (to === "c") return celsius;
  if (to === "f") return celsius * (9 / 5) + 32;
  if (to === "k") return celsius + 273.15;
  return Number.NaN;
}

// ---------- Direct land-area helpers (hot path) ----------

export function ropaniToM2(n: number): number {
  return ensureFinite(n, "ropaniToM2") * ROPANI_TO_M2;
}

export function m2ToRopani(n: number): number {
  return ensureFinite(n, "m2ToRopani") / ROPANI_TO_M2;
}

export function aanaToM2(n: number): number {
  return ensureFinite(n, "aanaToM2") * AANA_TO_M2;
}

export function m2ToAana(n: number): number {
  return ensureFinite(n, "m2ToAana") / AANA_TO_M2;
}

export function paisaToM2(n: number): number {
  return ensureFinite(n, "paisaToM2") * PAISA_TO_M2;
}

export function m2ToPaisa(n: number): number {
  return ensureFinite(n, "m2ToPaisa") / PAISA_TO_M2;
}

export function damToM2(n: number): number {
  return ensureFinite(n, "damToM2") * DAM_TO_M2;
}

export function m2ToDam(n: number): number {
  return ensureFinite(n, "m2ToDam") / DAM_TO_M2;
}

export function bighaToM2(n: number): number {
  return ensureFinite(n, "bighaToM2") * BIGHA_TO_M2;
}

export function m2ToBigha(n: number): number {
  return ensureFinite(n, "m2ToBigha") / BIGHA_TO_M2;
}

export function katthaToM2(n: number): number {
  return ensureFinite(n, "katthaToM2") * KATTHA_TO_M2;
}

export function m2ToKattha(n: number): number {
  return ensureFinite(n, "m2ToKattha") / KATTHA_TO_M2;
}

export function dhurToM2(n: number): number {
  return ensureFinite(n, "dhurToM2") * DHUR_TO_M2;
}

export function m2ToDhur(n: number): number {
  return ensureFinite(n, "m2ToDhur") / DHUR_TO_M2;
}

/** Cross-system: ropani → bigha (1 bigha ≈ 13.31 ropani). */
export function ropaniToBigha(n: number): number {
  return ropaniToM2(n) / BIGHA_TO_M2;
}

/** Cross-system: bigha → ropani. */
export function bighaToRopani(n: number): number {
  return bighaToM2(n) / ROPANI_TO_M2;
}
