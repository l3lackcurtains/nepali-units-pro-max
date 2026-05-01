/**
 * Shared types for `nepali-units-pro-max`.
 */

/** Categories of physical quantity supported by the library. */
export type UnitCategory =
  | "length"
  | "weight"
  | "area"
  | "volume"
  | "temperature";

/**
 * Definition of a single unit. Conversions are expressed via `toBase` —
 * the multiplier that takes a value in this unit to the category's base unit
 * (metre / kilogram / square-metre / litre).
 *
 * Temperature is the exception — its conversion uses formulas rather than a
 * single multiplier, so `toBase` is always `1` and the conversion code
 * special-cases the category.
 */
export interface UnitDef {
  /** Stable canonical key (e.g. `"ropani"`, `"m2"`, `"kg"`). */
  readonly key: string;
  /** Display label, English (e.g. `"Ropani"`, `"Square metre (m²)"`). */
  readonly label: string;
  /** Display label, Devanagari/Nepali (optional — empty for non-Nepali units). */
  readonly labelNe?: string;
  /** Multiplier from this unit to the category's base unit. */
  readonly toBase: number;
  /** Whether this is a traditional Nepali unit (vs metric/imperial). */
  readonly traditional?: boolean;
  /** Alternative names users might type — case- and diacritic-tolerant matching. */
  readonly aliases?: readonly string[];
}

/** A parsed compound segment, e.g. `{ value: 5, key: "ropani" }`. */
export interface CompoundPart {
  readonly value: number;
  readonly key: string;
}

/** Result of parsing a compound notation string like `"5 ropani 3 aana"`. */
export interface ParsedCompound {
  /** Total area in m² (always m² for compound parsing — area is the only category with a meaningful compound system). */
  readonly m2: number;
  /** Which Nepali land system the input used. */
  readonly system: "hill" | "terai" | "mixed";
  /** The individual `{ value, key }` parts that were summed. */
  readonly parts: readonly CompoundPart[];
  /** Original input text. */
  readonly raw: string;
}

/** Options for `formatCompound`. */
export interface FormatCompoundOptions {
  /** Which sub-units to use (default `"hill"` for ropani-system). */
  readonly system?: "hill" | "terai";
  /** Locale for unit labels (default `"en"`). */
  readonly locale?: "en" | "ne";
  /** Maximum precision for the smallest sub-unit (default 2). */
  readonly precision?: number;
  /** Separator between segments (default `" "`). */
  readonly separator?: string;
  /** Skip zero-value segments (default `true`). */
  readonly skipZero?: boolean;
}
