/**
 * The headline pro-max feature: compound notation for Nepali land area.
 *
 * Real-world Nepal real-estate listings express land like:
 *   "5 ropani 3 aana 2 paisa 1 dam"   (hill / Kathmandu valley system)
 *   "1 bigha 5 kattha 10 dhur"         (Terai / plains system)
 *
 * `parseCompound` reads either system into a total area in m².
 * `formatCompound` renders an m² value back as the most natural compound
 * representation in the chosen system.
 *
 * @example
 * parseCompound("5 ropani 3 aana 2 paisa")
 * // { m2: 2654.986875, system: "hill", parts: [...], raw: "..." }
 *
 * parseCompound("१ बिघा १० कठ्ठा")
 * // { m2: 10158.945, system: "terai", parts: [...] }
 *
 * formatCompound(2654.986875)
 * // "5 Ropani 3 Aana 2 Paisa"
 *
 * formatCompound(10158.945, { system: "terai", locale: "ne" })
 * // "१ बिघा १० कठ्ठा"
 */

import {
  AANA_TO_M2,
  BIGHA_TO_M2,
  DAM_TO_M2,
  DHUR_TO_M2,
  HILL_SYSTEM_KEYS,
  KATTHA_TO_M2,
  PAISA_TO_M2,
  ROPANI_TO_M2,
  TERAI_SYSTEM_KEYS,
} from "./constants.js";
import { getUnit } from "./lookup.js";
import type {
  CompoundPart,
  FormatCompoundOptions,
  ParsedCompound,
} from "./types.js";
import { asciifyDigits, ensureFinite } from "./util.js";

const HILL_KEYS = new Set<string>(HILL_SYSTEM_KEYS);
const TERAI_KEYS = new Set<string>(TERAI_SYSTEM_KEYS);

const M2_PER_KEY: Readonly<Record<string, number>> = {
  ropani: ROPANI_TO_M2,
  aana: AANA_TO_M2,
  paisa: PAISA_TO_M2,
  dam: DAM_TO_M2,
  bigha: BIGHA_TO_M2,
  kattha: KATTHA_TO_M2,
  dhur: DHUR_TO_M2,
};

/** Devanagari labels used by the formatter (locale `"ne"`). */
const DEV_LABELS: Readonly<Record<string, string>> = {
  ropani: "रोपनी",
  aana: "आना",
  paisa: "पैसा",
  dam: "दाम",
  bigha: "बिघा",
  kattha: "कठ्ठा",
  dhur: "धुर",
};

const ASCII_DIGITS_TO_DEV: Readonly<Record<string, string>> = {
  "0": "०", "1": "१", "2": "२", "3": "३", "4": "४",
  "5": "५", "6": "६", "7": "७", "8": "८", "9": "९",
};

function toDevDigits(s: string): string {
  let out = "";
  for (const ch of s) out += ASCII_DIGITS_TO_DEV[ch] ?? ch;
  return out;
}

// ---------- parseCompound ----------

/**
 * Parse a compound land notation like `"5 ropani 3 aana 2 paisa"` or
 * `"१ बिघा १० कठ्ठा"` into total area (m²) plus structured parts.
 *
 * Returns `null` if no recognised land segments are present.
 */
export function parseCompound(input: string): ParsedCompound | null {
  if (typeof input !== "string") return null;
  const original = input;
  const cleaned = asciifyDigits(input)
    // Thousands separators inside a number: "1,234 ropani" → "1234 ropani".
    .replace(/(?<=\d),(?=\d)/g, "")
    // Any remaining comma separates segments: "5 ropani, 3 aana".
    .replace(/,/g, " ")
    .replace(/[\s]+/g, " ")
    .trim();
  if (cleaned.length === 0) return null;

  // Match every `<value> <unit>` segment in the string.
  // Tokens between segments (whitespace, "and", "र") are ignored.
  // A unit name may not start with a digit, "+" or "-", so that the sign of a
  // following number is never swallowed by the preceding segment
  // ("5 ropani -3 aana" must not become "5 ropani 3 aana").
  const re = /([+-]?\d+(?:\.\d+)?)\s*([^\s\d+-][^\s\d]*(?:\s+[^\s\d+-][^\s\d]*)?)/g;
  const parts: CompoundPart[] = [];
  let m: RegExpExecArray | null;
  let m2 = 0;
  let hill = 0;
  let terai = 0;

  while ((m = re.exec(cleaned)) !== null) {
    const valueStr = m[1]!;
    const namePart = m[2]!.trim();

    // Try the immediate name; if not a recognised unit, try the first word
    // (covers cases like "ropani and 3 aana" — the "and" is its own match).
    let unit = getUnit(namePart);
    if (!unit) {
      const firstWord = namePart.split(/\s+/)[0]!;
      unit = getUnit(firstWord);
    }
    if (!unit) continue;
    if (!M2_PER_KEY[unit.key]) continue; // not a Nepali land sub-unit
    const value = Number(valueStr);
    if (!Number.isFinite(value)) continue;
    parts.push({ value, key: unit.key });
    m2 += value * M2_PER_KEY[unit.key]!;
    if (HILL_KEYS.has(unit.key)) hill++;
    else if (TERAI_KEYS.has(unit.key)) terai++;
  }

  if (parts.length === 0) return null;

  const system: ParsedCompound["system"] =
    hill > 0 && terai > 0 ? "mixed"
    : hill > 0 ? "hill"
    : "terai";

  return { m2, system, parts, raw: original };
}

/** Soft variant — equivalent to `parseCompound`, but never throws. */
export function safeParseCompound(input: string): ParsedCompound | null {
  try {
    return parseCompound(input);
  } catch {
    return null;
  }
}

// ---------- formatCompound ----------

/**
 * Render an `m²` value as a compound land notation in the chosen Nepali system.
 * Picks maximal sub-unit values: `2654.986875 m²` → `"5 Ropani 3 Aana 2 Paisa"`.
 *
 * The result is always canonical: a sub-unit never reaches the count of its
 * parent (4 dam are carried into 1 paisa, 16 paisa into 1 aana, …).
 *
 * @example
 * formatCompound(2654.986875)                       // "5 Ropani 3 Aana 2 Paisa"
 * formatCompound(2654.986875, { locale: "ne" })     // "५ रोपनी ३ आना २ पैसा"
 * formatCompound(10158.945, { system: "terai" })    // "1 Bigha 10 Kattha"
 */
export function formatCompound(
  m2: number,
  options: FormatCompoundOptions = {},
): string {
  ensureFinite(m2, "formatCompound");
  const {
    system = "hill",
    locale = "en",
    precision = 2,
    separator = " ",
    skipZero = true,
  } = options;

  const keys = (system === "terai" ? TERAI_SYSTEM_KEYS : HILL_SYSTEM_KEYS) as readonly string[];
  const decimals = Math.min(Math.max(Math.trunc(precision), 0), 15);
  const sign = m2 < 0 ? "-" : "";

  // Decompose into maximal sub-unit values (largest → smallest).
  const values: number[] = [];
  let remaining = Math.abs(m2);
  for (let i = 0; i < keys.length; i++) {
    const key = keys[i]!;
    const factor = M2_PER_KEY[key]!;
    const isLast = i === keys.length - 1;

    let v: number;
    if (isLast) {
      // Smallest sub-unit absorbs the fractional remainder.
      v = Math.max(0, round(remaining / factor, decimals));
    } else {
      // Add a tiny epsilon before flooring — `508.74 * 5` rounds to
      // `2543.6999…` in FP, which would otherwise floor to 4 ropani instead
      // of 5. The epsilon (1e-9) is far below any real-world land granularity.
      v = Math.floor(remaining / factor + 1e-9);
    }
    remaining -= v * factor;
    values.push(v);
  }

  // Normalise: carry a sub-unit that reached the count of its parent into that
  // parent, so "4 dam" (which equals 1 paisa) is rendered as "1 paisa".
  for (let i = values.length - 1; i > 0; i--) {
    const perParent = Math.round(M2_PER_KEY[keys[i - 1]!]! / M2_PER_KEY[keys[i]!]!);
    if (values[i]! >= perParent) {
      values[i]! -= perParent;
      values[i - 1]! += 1;
    }
  }

  const segments: string[] = [];
  for (let i = 0; i < keys.length; i++) {
    const v = values[i]!;
    if (skipZero && v === 0) continue;

    const key = keys[i]!;
    const labelEn = capitalize(key);
    const labelNe = DEV_LABELS[key] ?? key;
    const label = locale === "ne" ? labelNe : labelEn;
    const text = formatNumber(v);
    const value = locale === "ne" ? toDevDigits(text) : text;
    segments.push(`${value} ${label}`);
  }

  if (segments.length === 0) {
    // Edge case: m² is too small to register at the chosen precision.
    const labelEn = capitalize(keys[keys.length - 1]!);
    const labelNe = DEV_LABELS[keys[keys.length - 1]!] ?? keys[keys.length - 1]!;
    const label = locale === "ne" ? labelNe : labelEn;
    const zero = locale === "ne" ? "०" : "0";
    return `${sign}${zero} ${label}`;
  }
  return sign + segments.join(separator);
}

function capitalize(s: string): string {
  return s.charAt(0).toUpperCase() + s.slice(1);
}

function round(n: number, decimals: number): number {
  const f = Math.pow(10, decimals);
  return Math.round(n * f) / f;
}

function formatNumber(n: number): string {
  if (Number.isInteger(n)) return String(n);
  // Trim trailing zeros after rounding.
  return String(n).replace(/\.?0+$/u, "");
}
