import { describe, expect, it } from "vitest";
import {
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
} from "../src/index.js";

describe("convert (auto-category)", () => {
  it("metric area", () => {
    expect(convert(1, "km2", "m2")).toBe(1_000_000);
    expect(convert(1, "ha", "m2")).toBe(10_000);
    expect(convert(1, "acre", "m2")).toBeCloseTo(4046.86, 2);
  });

  it("Nepali area — hill system", () => {
    expect(convert(1, "ropani", "m2")).toBeCloseTo(508.74, 2);
    expect(convert(1, "aana", "m2")).toBeCloseTo(31.79625, 4);
    expect(convert(1, "paisa", "m2")).toBeCloseTo(7.949, 3);
    expect(convert(1, "dam", "m2")).toBeCloseTo(1.987, 3);
  });

  it("Nepali area — Terai system", () => {
    expect(convert(1, "bigha", "m2")).toBeCloseTo(6772.63, 2);
    expect(convert(1, "kattha", "m2")).toBeCloseTo(338.63, 2);
    expect(convert(1, "dhur", "m2")).toBeCloseTo(16.93, 2);
  });

  it("ropani sub-units (1 ropani = 16 aana = 64 paisa = 256 dam)", () => {
    expect(convert(16, "aana", "ropani")).toBeCloseTo(1, 4);
    expect(convert(64, "paisa", "ropani")).toBeCloseTo(1, 4);
    expect(convert(256, "dam", "ropani")).toBeCloseTo(1, 4);
  });

  it("bigha sub-units (1 bigha = 20 kattha = 400 dhur)", () => {
    expect(convert(20, "kattha", "bigha")).toBeCloseTo(1, 4);
    expect(convert(400, "dhur", "bigha")).toBeCloseTo(1, 4);
  });

  it("bilingual: Devanagari aliases work", () => {
    expect(convert(1, "रोपनी", "m2")).toBeCloseTo(508.74, 2);
    expect(convert(1, "बिघा", "वर्ग मिटर")).toBeCloseTo(6772.63, 2);
    expect(convert(1, "आना", "रोपनी")).toBeCloseTo(1 / 16, 4);
  });

  it("temperature uses formulas (not multiplicative)", () => {
    expect(convert(0, "c", "f")).toBeCloseTo(32, 6);
    expect(convert(100, "c", "f")).toBeCloseTo(212, 6);
    expect(convert(0, "c", "k")).toBeCloseTo(273.15, 6);
    expect(convert(32, "f", "c")).toBeCloseTo(0, 6);
    expect(convert(212, "f", "c")).toBeCloseTo(100, 6);
  });

  it("rejects cross-category", () => {
    expect(() => convert(1, "kg", "ropani")).toThrow();
    expect(() => convert(1, "ft", "L")).toThrow();
  });

  it("rejects unknown unit", () => {
    expect(() => convert(1, "xyz", "m2")).toThrow();
  });

  it("non-finite input returns NaN", () => {
    expect(convert(Number.NaN, "ropani", "m2")).toBeNaN();
  });
});

describe("direct land-area helpers", () => {
  it("ropani ↔ m²", () => {
    expect(ropaniToM2(2)).toBeCloseTo(1017.48, 2);
    expect(m2ToRopani(508.74)).toBeCloseTo(1, 4);
  });

  it("aana / paisa / dam round-trip", () => {
    expect(aanaToM2(16)).toBeCloseTo(508.74, 2);     // = 1 ropani
    expect(paisaToM2(64)).toBeCloseTo(508.74, 2);    // = 1 ropani
    expect(damToM2(256)).toBeCloseTo(508.74, 2);     // = 1 ropani
    expect(m2ToAana(31.79625)).toBeCloseTo(1, 4);
    expect(m2ToPaisa(7.949)).toBeCloseTo(1, 3);
    expect(m2ToDam(1.987)).toBeCloseTo(1, 3);
  });

  it("bigha / kattha / dhur round-trip", () => {
    expect(bighaToM2(1)).toBeCloseTo(6772.63, 2);
    expect(katthaToM2(20)).toBeCloseTo(6772.63, 2);
    expect(dhurToM2(400)).toBeCloseTo(6772.63, 2);
    expect(m2ToBigha(6772.63)).toBeCloseTo(1, 4);
    expect(m2ToKattha(338.6315)).toBeCloseTo(1, 4);
    expect(m2ToDhur(16.931575)).toBeCloseTo(1, 4);
  });

  it("cross-system: 1 bigha ≈ 13.31 ropani", () => {
    expect(bighaToRopani(1)).toBeCloseTo(13.31, 2);
    expect(ropaniToBigha(13.31)).toBeCloseTo(1, 2);
  });
});

describe("convertUnit (low-level)", () => {
  it("m → km", () => {
    expect(convertUnit(1500, "length", "m", "km")).toBe(1.5);
  });

  it("kg → lb", () => {
    expect(convertUnit(1, "weight", "kg", "lb")).toBeCloseTo(2.20462, 3);
  });

  it("returns NaN on unknown key", () => {
    expect(convertUnit(1, "area", "foo", "bar")).toBeNaN();
  });
});
