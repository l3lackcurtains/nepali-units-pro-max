/**
 * Regression tests for defects found during the 2026 correctness audit.
 *
 * Every test in this file fails against the pre-fix implementation (except the
 * "documented example values" block, which pins the corrected JSDoc claims).
 */

import { describe, expect, it } from "vitest";
import {
  AREA_UNITS,
  DAM_TO_M2,
  KATTHA_TO_M2,
  PAISA_TO_M2,
  convert,
  convertUnit,
  formatCompound,
  formatConvertedValue,
  formatUnit,
  getCategories,
  getUnit,
  getUnitInCategory,
  getUnitsForCategory,
  parseCompound,
  parseUnit,
} from "../src/index.js";

// ---------- parseCompound ----------

describe("regression: parseCompound", () => {
  it("keeps the sign of a segment that is not the first one", () => {
    const r = parseCompound("5 ropani -3 aana");
    expect(r).not.toBeNull();
    expect(r!.parts).toEqual([
      { value: 5, key: "ropani" },
      { value: -3, key: "aana" },
    ]);
    expect(r!.m2).toBeCloseTo(5 * 508.74 - 3 * 31.79625, 6);
  });

  it("does not silently turn a negative segment into a positive one", () => {
    const negative = parseCompound("5 ropani -3 aana")!;
    const positive = parseCompound("5 ropani 3 aana")!;
    expect(negative.m2).toBeLessThan(positive.m2);
  });

  it("reads thousands separators inside a compound value", () => {
    const r = parseCompound("1,234 ropani");
    expect(r).not.toBeNull();
    expect(r!.parts).toEqual([{ value: 1234, key: "ropani" }]);
    expect(r!.m2).toBeCloseTo(1234 * 508.74, 6);
  });

  it("still accepts a comma as a segment separator", () => {
    const expected = 5 * 508.74 + 3 * 31.79625;
    expect(parseCompound("5 ropani, 3 aana")!.m2).toBeCloseTo(expected, 6);
    expect(parseCompound("5 ropani,3 aana")!.m2).toBeCloseTo(expected, 6);
  });

  it("still ignores filler words between segments", () => {
    const expected = 5 * 508.74 + 3 * 31.79625 + 2 * 7.9490625;
    expect(parseCompound("5 ropani and 3 aana and 2 paisa")!.m2).toBeCloseTo(expected, 6);
  });
});

// ---------- formatCompound ----------

describe("regression: formatCompound", () => {
  it("never emits a sub-unit that reaches the count of its parent", () => {
    // 4 dam == 1 paisa, so "4 Dam" was not a canonical compound.
    expect(formatCompound(7.94)).toBe("1 Paisa");
    expect(formatCompound(2654.98)).toBe("5 Ropani 3 Aana 2 Paisa");
    // 20 dhur == 1 kattha.
    expect(formatCompound(338.6, { system: "terai" })).toBe("1 Kattha");
  });

  it("keeps every emitted sub-unit below its parent's count", () => {
    const perParent: Record<string, number> = {
      aana: 16, // aana per ropani
      paisa: 4, // paisa per aana
      dam: 4, // dam per paisa
      kattha: 20, // kattha per bigha
      dhur: 20, // dhur per kattha
    };
    const samples: number[] = [];
    for (let k = 0; k <= 40; k++) {
      for (let j = 0; j <= 100; j++) {
        samples.push(k * PAISA_TO_M2 + (j / 100) * PAISA_TO_M2);
      }
    }
    for (const m2 of samples) {
      for (const system of ["hill", "terai"] as const) {
        const parsed = parseCompound(formatCompound(m2, { system }));
        expect(parsed, `${system} ${m2}`).not.toBeNull();
        for (const part of parsed!.parts) {
          const limit = perParent[part.key];
          if (limit === undefined) continue;
          expect(part.value, `${system} ${m2} → ${part.key}`).toBeLessThan(limit);
        }
      }
    }
  });

  it("formats a negative area with the correct magnitude", () => {
    expect(formatCompound(-2543.7)).toBe("-5 Ropani");
    expect(formatCompound(-1)).toBe("-0.5 Dam");
    expect(formatCompound(-2625.4)).toBe("-5 Ropani 2 Aana 2 Paisa 1.11 Dam");
  });

  it("round-trips a negative compound", () => {
    const parsed = parseCompound("-5 ropani")!;
    expect(parsed.m2).toBeCloseTo(-2543.7, 6);
    const formatted = formatCompound(parsed.m2);
    expect(formatted).toBe("-5 Ropani");
    expect(parseCompound(formatted)!.m2).toBeCloseTo(-2543.7, 6);
  });

  it("is stable across a format → parse → format round trip", () => {
    for (const m2 of [0, 1, 7.94, 508.74, 2543.7, 2654.986875, 10158.945]) {
      const once = formatCompound(m2);
      expect(formatCompound(parseCompound(once)!.m2)).toBe(once);
    }
  });

  it("keeps the smallest sub-unit consistent with the dam factor", () => {
    // One dam is the finest hill unit; 256 dam make one ropani.
    expect(formatCompound(256 * DAM_TO_M2)).toBe("1 Ropani");
    // 4 paisa make an aana, 4 aana make a paisa worth of dam — the formatter
    // always reduces to the canonical (largest) representation.
    expect(formatCompound(4 * PAISA_TO_M2)).toBe("1 Aana");
    expect(formatCompound(4 * DAM_TO_M2)).toBe("1 Paisa");
    expect(formatCompound(20 * KATTHA_TO_M2, { system: "terai" })).toBe("1 Bigha");
  });
});

// ---------- lookup ----------

describe("regression: lookup", () => {
  it("resolves superscript area and volume symbols", () => {
    expect(getUnit("m²")?.key).toBe("m2");
    expect(getUnit("km²")?.key).toBe("km2");
    expect(getUnit("ft²")?.key).toBe("ft2");
    expect(getUnit("yd²")?.key).toBe("yd2");
    expect(getUnit("m³")?.key).toBe("m3");
  });

  it("ignores the Devanagari nukta when matching", () => {
    expect(getUnit("क़ठ्ठा")?.key).toBe("kattha");
    expect(getUnit("कठ्ठा")?.key).toBe("kattha");
  });

  it("resolves a unit only inside the requested category", () => {
    expect(getUnitInCategory("sqm", "area")?.key).toBe("m2");
    expect(getUnitInCategory("sqm", "length")).toBeUndefined();
    expect(getUnitInCategory("C", "temperature")?.key).toBe("c");
    expect(getUnitInCategory("", "area")).toBeUndefined();
  });

  it("throws a TypeError for an unknown category", () => {
    expect(() => getUnitsForCategory("bogus" as never)).toThrow(TypeError);
  });

  it("has no alias that resolves to two different units", () => {
    const seen = new Map<string, string>();
    for (const category of getCategories()) {
      for (const unit of getUnitsForCategory(category)) {
        const names = [
          unit.key,
          unit.label,
          ...(unit.labelNe ? [unit.labelNe] : []),
          ...(unit.aliases ?? []),
        ];
        for (const name of names) {
          const normalised = name.toLowerCase().replace(/\s+/g, " ");
          const previous = seen.get(normalised);
          if (previous !== undefined) {
            expect(previous, `ambiguous name "${name}"`).toBe(unit.key);
          } else {
            seen.set(normalised, unit.key);
          }
        }
      }
    }
  });

  it("gives every unit a Devanagari label", () => {
    for (const category of getCategories()) {
      for (const unit of getUnitsForCategory(category)) {
        expect(unit.labelNe, unit.key).toBeTruthy();
      }
    }
  });
});

// ---------- conversion ----------

describe("regression: conversion", () => {
  it("resolves aliases inside convertUnit", () => {
    expect(convertUnit(0, "temperature", "C", "F")).toBe(32);
    expect(convertUnit(1, "area", "वर्ग मिटर", "m2")).toBe(1);
    expect(convertUnit(1, "area", "m²", "m2")).toBe(1);
  });

  it("still returns NaN for an unknown unit key", () => {
    expect(convertUnit(1, "area", "foo", "bar")).toBeNaN();
  });

  it("reports an unknown unit even when the value is not finite", () => {
    expect(() => convert(Number.NaN, "xyz", "m2")).toThrow(TypeError);
    expect(convert(Number.NaN, "ropani", "m2")).toBeNaN();
  });

  it("converts using a superscript symbol", () => {
    expect(convert(1, "m²", "m2")).toBe(1);
    expect(parseUnit("1,234 m²")).toEqual({ value: 1234, key: "m2" });
  });
});

// ---------- parsing / formatting ----------

describe("regression: parsing and formatting", () => {
  it("accepts a leading plus sign", () => {
    expect(parseUnit("+5 ropani")).toEqual({ value: 5, key: "ropani" });
  });

  it("rejects a non-finite value in formatUnit", () => {
    expect(() => formatUnit(Number.NaN, "ropani")).toThrow(RangeError);
    expect(() => formatUnit(Number.POSITIVE_INFINITY, "ropani")).toThrow(RangeError);
  });
});

// ---------- documented examples ----------

describe("regression: documented example values", () => {
  it("matches the compound notation examples", () => {
    expect(parseCompound("5 ropani 3 aana 2 paisa")!.m2).toBe(2654.986875);
    expect(formatCompound(2654.986875)).toBe("5 Ropani 3 Aana 2 Paisa");
    expect(formatCompound(2654.986875, { locale: "ne" })).toBe("५ रोपनी ३ आना २ पैसा");
    expect(formatCompound(10158.945, { system: "terai" })).toBe("1 Bigha 10 Kattha");
    expect(formatCompound(10158.945, { system: "terai", locale: "ne" })).toBe(
      "१ बिघा १० कठ्ठा",
    );
  });

  it("matches the formatting examples", () => {
    expect(formatConvertedValue(508.74012)).toBe("508.7401");
    expect(formatConvertedValue(0.0000015)).toBe("0.0000015");
    expect(formatUnit(5.25, "ropani")).toBe("5.25 Ropani");
    expect(formatUnit(5.25, "ropani", { locale: "ne" })).toBe("5.25 रोपनी");
    expect(formatUnit(1234, "m2", { withLabel: false })).toBe("1234");
  });

  it("keeps the Nepali sub-unit factors self-consistent", () => {
    const byKey = Object.fromEntries(AREA_UNITS.map((u) => [u.key, u.toBase]));
    expect(byKey.aana! * 16).toBeCloseTo(byKey.ropani!, 6);
    expect(byKey.paisa! * 4).toBeCloseTo(byKey.aana!, 6);
    expect(byKey.dam! * 4).toBeCloseTo(byKey.paisa!, 6);
    expect(byKey.kattha! * 20).toBeCloseTo(byKey.bigha!, 6);
    expect(byKey.dhur! * 20).toBeCloseTo(byKey.kattha!, 6);
  });
});
