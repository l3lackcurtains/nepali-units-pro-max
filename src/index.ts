/**
 * `nepali-units-pro-max` — traditional Nepali land/measurement units alongside
 * standard length / weight / area / volume / temperature.
 *
 * Headline feature: compound notation parser/formatter for Nepali land area —
 * `"5 ropani 3 aana 2 paisa"` ↔ m².
 *
 * @packageDocumentation
 *
 * @example
 * ```ts
 * import { convert, ropaniToM2, parseCompound, formatCompound } from "nepali-units-pro-max";
 *
 * convert(1, "ropani", "m2");                   // 508.74
 * ropaniToM2(2.5);                               // 1271.85
 * parseCompound("5 ropani 3 aana 2 paisa").m2;  // 2654.986875
 * formatCompound(2654.986875);                   // "5 Ropani 3 Aana 2 Paisa"
 * ```
 */

// ---------- Types ----------
export type {
  CompoundPart,
  FormatCompoundOptions,
  ParsedCompound,
  UnitCategory,
  UnitDef,
} from "./types.js";

// ---------- Constants & data ----------
export {
  AANA_TO_M2,
  AREA_UNITS,
  BIGHA_TO_M2,
  CATEGORY_LABELS,
  DAM_TO_M2,
  DHUR_TO_M2,
  HILL_SYSTEM_KEYS,
  KATTHA_TO_M2,
  LENGTH_UNITS,
  PAISA_TO_M2,
  ROPANI_TO_M2,
  TEMPERATURE_UNITS,
  TERAI_SYSTEM_KEYS,
  VOLUME_UNITS,
  WEIGHT_UNITS,
} from "./constants.js";

// ---------- Lookup ----------
export {
  getCategories,
  getCategoryOf,
  getTraditionalNepaliUnits,
  getUnit,
  getUnitInCategory,
  getUnitsForCategory,
} from "./lookup.js";

// ---------- Conversion ----------
export {
  aanaToM2,
  bighaToM2,
  bighaToRopani,
  convert,
  convertUnit,
  damToM2,
  dhurToM2,
  katthaToM2,
  m2ToAana,
  m2ToBigha,
  m2ToDam,
  m2ToDhur,
  m2ToKattha,
  m2ToPaisa,
  m2ToRopani,
  paisaToM2,
  ropaniToBigha,
  ropaniToM2,
} from "./convert.js";

// ---------- Formatting ----------
export {
  type FormatUnitOptions,
  formatConvertedValue,
  formatUnit,
} from "./format.js";

// ---------- Parsing ----------
export {
  type ParsedUnit,
  isValidUnitInput,
  parseUnit,
  safeParseUnit,
} from "./parse.js";

// ---------- Compound notation (the headline feature) ----------
export {
  formatCompound,
  parseCompound,
  safeParseCompound,
} from "./compound.js";
