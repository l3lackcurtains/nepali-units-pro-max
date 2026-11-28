/**
 * Unit definition tables.
 *
 * Conversion factors take a value in the unit to the **base unit** of its
 * category (metre / kilogram / square-metre / litre). Temperature is
 * formula-based and special-cased in `convert.ts`.
 *
 * Nepali land-area conventions (Survey Department, metric system):
 *  - Hill system: 1 ropani = 16 aana = 64 paisa = 256 dam = 508.74 m²
 *  - Terai system: 1 bigha = 20 kattha = 400 dhur = 6772.63 m²
 *
 * The two systems are independent — a Terai bigha is *not* a whole number of
 * hill ropani: 1 bigha = 6772.63 / 508.74 ≈ 13.31 ropani.
 */

import type { UnitCategory, UnitDef } from "./types.js";

// ---------- Length (base: metre) ----------

export const LENGTH_UNITS: readonly UnitDef[] = [
  { key: "m", label: "Metre (m)", labelNe: "मिटर", toBase: 1, aliases: ["metre", "meter", "meters", "metres", "मिटर"] },
  { key: "km", label: "Kilometre (km)", labelNe: "किलोमिटर", toBase: 1000, aliases: ["kilometre", "kilometer", "kilometers", "kilometres", "किलोमिटर"] },
  { key: "cm", label: "Centimetre (cm)", labelNe: "सेन्टिमिटर", toBase: 0.01, aliases: ["centimetre", "centimeter", "centimeters", "सेन्टिमिटर"] },
  { key: "mm", label: "Millimetre (mm)", labelNe: "मिलिमिटर", toBase: 0.001, aliases: ["millimetre", "millimeter", "मिलिमिटर"] },
  { key: "mi", label: "Mile (mi)", labelNe: "माइल", toBase: 1609.344, aliases: ["mile", "miles"] },
  { key: "yd", label: "Yard (yd)", labelNe: "गज", toBase: 0.9144, aliases: ["yard", "yards", "gaj", "गज"] },
  { key: "ft", label: "Foot (ft)", labelNe: "फुट", toBase: 0.3048, aliases: ["foot", "feet"] },
  { key: "in", label: "Inch (in)", labelNe: "इन्च", toBase: 0.0254, aliases: ["inch", "inches"] },
];

// ---------- Weight (base: kilogram) ----------

export const WEIGHT_UNITS: readonly UnitDef[] = [
  { key: "kg", label: "Kilogram (kg)", labelNe: "किलोग्राम", toBase: 1, aliases: ["kilogram", "kilograms", "kilo", "किलो", "किलोग्राम"] },
  { key: "g", label: "Gram (g)", labelNe: "ग्राम", toBase: 0.001, aliases: ["gram", "grams", "gm", "ग्राम"] },
  { key: "mg", label: "Milligram (mg)", labelNe: "मिलिग्राम", toBase: 0.000_001, aliases: ["milligram", "milligrams"] },
  { key: "lb", label: "Pound (lb)", labelNe: "पाउण्ड", toBase: 0.453_592_37, aliases: ["pound", "pounds", "lbs"] },
  { key: "oz", label: "Ounce (oz)", labelNe: "औंस", toBase: 0.028_349_523_125, aliases: ["ounce", "ounces"] },
  { key: "ton", label: "Metric ton", labelNe: "मेट्रिक टन", toBase: 1000, aliases: ["tonne", "tonnes", "tons"] },
];

// ---------- Area (base: square metre) ----------
//
// Nepali traditional area units come in two systems:
//   Hill (ropani-based):
//     1 ropani  = 508.74 m²   = 16 aana = 64 paisa = 256 dam
//     1 aana    =  31.79625 m²
//     1 paisa   =   7.949 m²
//     1 dam     =   1.987 m²
//   Terai (bigha-based):
//     1 bigha   = 6772.63 m²  = 20 kattha = 400 dhur
//     1 kattha  =  338.6315 m²
//     1 dhur    =   16.93 m²

export const AREA_UNITS: readonly UnitDef[] = [
  // Metric / imperial
  { key: "m2", label: "Square metre (m²)", labelNe: "वर्ग मिटर", toBase: 1, aliases: ["m^2", "m²", "sqm", "sq m", "square metre", "square meter", "square metres", "square meters", "वर्ग मिटर"] },
  { key: "km2", label: "Square kilometre (km²)", labelNe: "वर्ग किलोमिटर", toBase: 1_000_000, aliases: ["km^2", "km²", "sqkm", "sq km", "square kilometre", "square kilometers", "square kilometres"] },
  { key: "ha", label: "Hectare", labelNe: "हेक्टर", toBase: 10_000, aliases: ["hectare", "hectares", "हेक्टर"] },
  { key: "acre", label: "Acre", labelNe: "एकर", toBase: 4046.8564224, aliases: ["acres"] },
  { key: "ft2", label: "Square foot (ft²)", labelNe: "वर्ग फुट", toBase: 0.092_903_04, aliases: ["sqft", "sq ft", "ft²", "square foot", "square feet"] },
  { key: "yd2", label: "Square yard (yd²)", labelNe: "वर्ग गज", toBase: 0.836_127_36, aliases: ["sqyd", "sq yd", "yd²", "square yard", "square yards"] },

  // Nepali — hill system (ropani-based, 16/64/256 sub-units)
  { key: "ropani", label: "Ropani", labelNe: "रोपनी", toBase: 508.74, traditional: true, aliases: ["ropani", "रोपनी", "ropani'", "ropani."] },
  { key: "aana", label: "Aana", labelNe: "आना", toBase: 31.79625, traditional: true, aliases: ["aana", "anna", "ana", "आना"] },
  { key: "paisa", label: "Paisa", labelNe: "पैसा", toBase: 7.9490625, traditional: true, aliases: ["paisa", "paise", "पैसा"] },
  { key: "dam", label: "Dam", labelNe: "दाम", toBase: 1.987265625, traditional: true, aliases: ["dam", "daam", "दाम"] },

  // Nepali — Terai system (bigha-based, 20/400 sub-units)
  { key: "bigha", label: "Bigha", labelNe: "बिघा", toBase: 6772.63, traditional: true, aliases: ["bigha", "biga", "बिघा"] },
  { key: "kattha", label: "Kattha", labelNe: "कठ्ठा", toBase: 338.6315, traditional: true, aliases: ["kattha", "katha", "kaththa", "कठ्ठा"] },
  { key: "dhur", label: "Dhur", labelNe: "धुर", toBase: 16.931575, traditional: true, aliases: ["dhur", "dhoor", "धुर"] },
];

// ---------- Volume (base: litre) ----------

export const VOLUME_UNITS: readonly UnitDef[] = [
  { key: "l", label: "Litre (L)", labelNe: "लिटर", toBase: 1, aliases: ["litre", "liter", "liters", "litres", "L", "लिटर"] },
  { key: "ml", label: "Millilitre (mL)", labelNe: "मिलिलिटर", toBase: 0.001, aliases: ["millilitre", "milliliter", "mL"] },
  { key: "m3", label: "Cubic metre (m³)", labelNe: "घन मिटर", toBase: 1000, aliases: ["cubic metre", "cubic meter", "m^3", "m³"] },
  { key: "gal_us", label: "Gallon (US)", labelNe: "ग्यालन", toBase: 3.785_411_784, aliases: ["gallon", "gal", "gallons"] },
  { key: "qt", label: "Quart (US)", labelNe: "क्वार्ट", toBase: 0.946_352_946, aliases: ["quart", "quarts"] },
  { key: "pt", label: "Pint (US)", labelNe: "पिन्ट", toBase: 0.473_176_473, aliases: ["pint", "pints"] },
  { key: "cup", label: "Cup (US)", labelNe: "कप", toBase: 0.236_588_236_5, aliases: ["cups"] },
  { key: "floz", label: "Fluid ounce (US)", labelNe: "फ्लुइड आउन्स", toBase: 0.029_573_529_562_5, aliases: ["fluid ounce", "fl oz", "fluid ounces"] },
];

// ---------- Temperature (formula-based; toBase ignored) ----------

export const TEMPERATURE_UNITS: readonly UnitDef[] = [
  { key: "c", label: "Celsius (°C)", labelNe: "सेल्सियस", toBase: 1, aliases: ["celsius", "centigrade", "°C", "C"] },
  { key: "f", label: "Fahrenheit (°F)", labelNe: "फरेनहाइट", toBase: 1, aliases: ["fahrenheit", "°F", "F"] },
  { key: "k", label: "Kelvin (K)", labelNe: "केल्भिन", toBase: 1, aliases: ["kelvin", "K"] },
];

// ---------- Category index ----------

export const CATEGORY_LABELS: Readonly<Record<UnitCategory, string>> = {
  length: "Length",
  weight: "Weight",
  area: "Area",
  volume: "Volume",
  temperature: "Temperature",
};

/** Direct named factor constants (m² per unit) for hot-path consumers. */
export const ROPANI_TO_M2 = 508.74;
export const AANA_TO_M2 = 31.79625;
export const PAISA_TO_M2 = 7.9490625;
export const DAM_TO_M2 = 1.987265625;
export const BIGHA_TO_M2 = 6772.63;
export const KATTHA_TO_M2 = 338.6315;
export const DHUR_TO_M2 = 16.931575;

/** Ordered sub-units per Nepali land system, largest → smallest. */
export const HILL_SYSTEM_KEYS = ["ropani", "aana", "paisa", "dam"] as const;
export const TERAI_SYSTEM_KEYS = ["bigha", "kattha", "dhur"] as const;
