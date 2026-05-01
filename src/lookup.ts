/**
 * Unit lookup — resolve any user-typed unit name (English / Devanagari / alias /
 * casing) to a canonical `UnitDef`.
 *
 * @example
 * getUnit("ropani")?.key       // "ropani"
 * getUnit("रोपनी")?.key         // "ropani"
 * getUnit("Bigha")?.key         // "bigha"
 * getUnit("sq m")?.key          // "m2"
 * getCategoryOf("kattha")        // "area"
 */

import {
  AREA_UNITS,
  LENGTH_UNITS,
  TEMPERATURE_UNITS,
  VOLUME_UNITS,
  WEIGHT_UNITS,
} from "./constants.js";
import type { UnitCategory, UnitDef } from "./types.js";
import { fold } from "./util.js";

const CATEGORY_TABLES: Readonly<Record<UnitCategory, readonly UnitDef[]>> = {
  length: LENGTH_UNITS,
  weight: WEIGHT_UNITS,
  area: AREA_UNITS,
  volume: VOLUME_UNITS,
  temperature: TEMPERATURE_UNITS,
};

/** Build folded-name → (unit, category) lookup once at module load. */
const UNIT_INDEX: ReadonlyMap<string, { unit: UnitDef; category: UnitCategory }> = (() => {
  const map = new Map<string, { unit: UnitDef; category: UnitCategory }>();
  for (const category of Object.keys(CATEGORY_TABLES) as UnitCategory[]) {
    for (const unit of CATEGORY_TABLES[category]) {
      // Index the canonical key, the English label, the Nepali label, and all
      // aliases. Folded for case/diacritic insensitivity.
      const candidates = [
        unit.key,
        unit.label,
        ...(unit.labelNe ? [unit.labelNe] : []),
        ...(unit.aliases ?? []),
      ];
      for (const c of candidates) {
        const k = fold(c);
        if (k && !map.has(k)) {
          map.set(k, { unit, category });
        }
      }
    }
  }
  return map;
})();

/** Resolve a query string to a unit definition. */
export function getUnit(query: string): UnitDef | undefined {
  if (!query) return undefined;
  const folded = fold(query);
  return UNIT_INDEX.get(folded)?.unit;
}

/** Resolve a query string to its category (e.g., `"ropani"` → `"area"`). */
export function getCategoryOf(query: string): UnitCategory | undefined {
  if (!query) return undefined;
  return UNIT_INDEX.get(fold(query))?.category;
}

/** All units in a given category, in display order. */
export function getUnitsForCategory(category: UnitCategory): readonly UnitDef[] {
  return CATEGORY_TABLES[category];
}

/** All categories supported. */
export function getCategories(): readonly UnitCategory[] {
  return Object.keys(CATEGORY_TABLES) as UnitCategory[];
}

/** Get all traditional Nepali units (across categories). */
export function getTraditionalNepaliUnits(): readonly UnitDef[] {
  const out: UnitDef[] = [];
  for (const category of Object.keys(CATEGORY_TABLES) as UnitCategory[]) {
    for (const u of CATEGORY_TABLES[category]) {
      if (u.traditional) out.push(u);
    }
  }
  return out;
}
