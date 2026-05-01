import { describe, expect, it } from "vitest";
import {
  formatCompound,
  formatConvertedValue,
  formatUnit,
  isValidUnitInput,
  parseCompound,
  parseUnit,
  safeParseCompound,
  safeParseUnit,
} from "../src/index.js";

describe("parseUnit", () => {
  it("simple ASCII", () => {
    expect(parseUnit("5 ropani")).toEqual({ value: 5, key: "ropani" });
    expect(parseUnit("10 bigha")).toEqual({ value: 10, key: "bigha" });
  });

  it("decimals", () => {
    expect(parseUnit("5.25 ropani")).toEqual({ value: 5.25, key: "ropani" });
  });

  it("Devanagari digits", () => {
    expect(parseUnit("५ रोपनी")).toEqual({ value: 5, key: "ropani" });
    expect(parseUnit("१० बिघा")).toEqual({ value: 10, key: "bigha" });
  });

  it("commas in number", () => {
    expect(parseUnit("1,234 m2")).toEqual({ value: 1234, key: "m2" });
  });

  it("alias forms", () => {
    expect(parseUnit("5 Anna")?.key).toBe("aana");
    expect(parseUnit("3 Katha")?.key).toBe("kattha");
  });

  it("returns null on garbage", () => {
    expect(parseUnit("hello")).toBeNull();
    expect(parseUnit("")).toBeNull();
    expect(parseUnit("5 xyz")).toBeNull();
  });

  it("isValidUnitInput", () => {
    expect(isValidUnitInput("5 ropani")).toBe(true);
    expect(isValidUnitInput("garbage")).toBe(false);
  });

  it("safeParseUnit returns null", () => {
    expect(safeParseUnit("garbage")).toBeNull();
  });
});

describe("parseCompound", () => {
  it("hill system: 5 ropani 3 aana 2 paisa", () => {
    const r = parseCompound("5 ropani 3 aana 2 paisa");
    expect(r).not.toBeNull();
    expect(r!.system).toBe("hill");
    expect(r!.parts).toHaveLength(3);
    // 5 × 508.74 + 3 × 31.79625 + 2 × 7.949 = 2543.7 + 95.388 + 15.898 ≈ 2654.99
    expect(r!.m2).toBeCloseTo(5 * 508.74 + 3 * 31.79625 + 2 * 7.9490625, 2);
  });

  it("hill: full chain", () => {
    const r = parseCompound("1 ropani 1 aana 1 paisa 1 dam");
    expect(r!.m2).toBeCloseTo(508.74 + 31.79625 + 7.9490625 + 1.987265625, 4);
  });

  it("Terai system: 1 bigha 5 kattha 10 dhur", () => {
    const r = parseCompound("1 bigha 5 kattha 10 dhur");
    expect(r!.system).toBe("terai");
    // 6772.63 + 5 × 338.6315 + 10 × 16.931575
    expect(r!.m2).toBeCloseTo(6772.63 + 5 * 338.6315 + 10 * 16.931575, 2);
  });

  it("Devanagari: १ बिघा १० कठ्ठा", () => {
    const r = parseCompound("१ बिघा १० कठ्ठा");
    expect(r!.system).toBe("terai");
    expect(r!.m2).toBeCloseTo(6772.63 + 10 * 338.6315, 2);
  });

  it("decimals", () => {
    const r = parseCompound("2.5 ropani");
    expect(r!.m2).toBeCloseTo(1271.85, 2);
  });

  it("mixed system flagged", () => {
    const r = parseCompound("1 ropani 2 kattha");
    expect(r!.system).toBe("mixed");
  });

  it("returns null on garbage", () => {
    expect(parseCompound("hello world")).toBeNull();
    expect(parseCompound("")).toBeNull();
    expect(parseCompound("5 m2")).toBeNull();  // not a Nepali land sub-unit
  });

  it("safeParseCompound", () => {
    expect(safeParseCompound("garbage")).toBeNull();
  });
});

describe("formatCompound", () => {
  it("hill system from m²", () => {
    const m2 = 5 * 508.74 + 3 * 31.79625 + 2 * 7.9490625; // 2654.99
    expect(formatCompound(m2)).toBe("5 Ropani 3 Aana 2 Paisa");
  });

  it("Terai system", () => {
    const m2 = 1 * 6772.63 + 5 * 338.6315 + 10 * 16.931575;
    expect(formatCompound(m2, { system: "terai" })).toBe("1 Bigha 5 Kattha 10 Dhur");
  });

  it("Nepali locale", () => {
    const m2 = 1 * 508.74 + 1 * 31.79625;
    expect(formatCompound(m2, { locale: "ne" })).toBe("१ रोपनी १ आना");
  });

  it("skips zero segments by default", () => {
    expect(formatCompound(508.74 * 5)).toBe("5 Ropani");
  });

  it("zero-area edge case", () => {
    expect(formatCompound(0)).toMatch(/Dam$/);
  });

  it("round-trip parseCompound → formatCompound stable for clean inputs", () => {
    const r = parseCompound("5 ropani 3 aana");
    const back = formatCompound(r!.m2);
    expect(back).toContain("5 Ropani");
    expect(back).toContain("3 Aana");
  });
});

describe("formatConvertedValue", () => {
  it("trims trailing zeros", () => {
    expect(formatConvertedValue(508.74)).toBe("508.74");
    expect(formatConvertedValue(1.0)).toBe("1");
    expect(formatConvertedValue(1.5)).toBe("1.5");
  });

  it("handles tiny values", () => {
    expect(formatConvertedValue(0.000_001_5)).toBe("0.0000015");
  });

  it("handles zero", () => {
    expect(formatConvertedValue(0)).toBe("0");
  });
});

describe("formatUnit", () => {
  it("English label", () => {
    expect(formatUnit(5.25, "ropani")).toBe("5.25 Ropani");
  });

  it("Nepali label", () => {
    expect(formatUnit(5.25, "ropani", { locale: "ne" })).toBe("5.25 रोपनी");
  });

  it("strips parens for inline display", () => {
    expect(formatUnit(1234, "m2")).toBe("1234 Square metre");
  });

  it("withLabel: false", () => {
    expect(formatUnit(1234, "m2", { withLabel: false })).toBe("1234");
  });

  it("custom precision", () => {
    expect(formatUnit(508.7401, "m2", { precision: 2 })).toBe("508.74 Square metre");
  });

  it("rejects unknown unit", () => {
    expect(() => formatUnit(1, "xyz")).toThrow();
  });
});
