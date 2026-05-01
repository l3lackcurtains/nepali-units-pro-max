import { describe, expect, it } from "vitest";
import {
  AREA_UNITS,
  getCategories,
  getCategoryOf,
  getTraditionalNepaliUnits,
  getUnit,
  getUnitsForCategory,
} from "../src/index.js";

describe("getUnit", () => {
  it("by canonical key", () => {
    expect(getUnit("ropani")?.key).toBe("ropani");
    expect(getUnit("m2")?.key).toBe("m2");
    expect(getUnit("kg")?.key).toBe("kg");
  });

  it("case-insensitive", () => {
    expect(getUnit("Ropani")?.key).toBe("ropani");
    expect(getUnit("BIGHA")?.key).toBe("bigha");
    expect(getUnit("Aana")?.key).toBe("aana");
  });

  it("Devanagari aliases", () => {
    expect(getUnit("रोपनी")?.key).toBe("ropani");
    expect(getUnit("आना")?.key).toBe("aana");
    expect(getUnit("पैसा")?.key).toBe("paisa");
    expect(getUnit("दाम")?.key).toBe("dam");
    expect(getUnit("बिघा")?.key).toBe("bigha");
    expect(getUnit("कठ्ठा")?.key).toBe("kattha");
    expect(getUnit("धुर")?.key).toBe("dhur");
  });

  it("alternative English spellings", () => {
    expect(getUnit("Anna")?.key).toBe("aana");
    expect(getUnit("Katha")?.key).toBe("kattha");
    expect(getUnit("Dhoor")?.key).toBe("dhur");
  });

  it("descriptive labels", () => {
    expect(getUnit("Square metre (m²)")?.key).toBe("m2");
    expect(getUnit("Kilogram (kg)")?.key).toBe("kg");
  });

  it("unknown returns undefined", () => {
    expect(getUnit("xyz")).toBeUndefined();
    expect(getUnit("")).toBeUndefined();
  });
});

describe("getCategoryOf", () => {
  it("Nepali traditional → area", () => {
    expect(getCategoryOf("ropani")).toBe("area");
    expect(getCategoryOf("bigha")).toBe("area");
    expect(getCategoryOf("रोपनी")).toBe("area");
  });

  it("metric units", () => {
    expect(getCategoryOf("m")).toBe("length");
    expect(getCategoryOf("kg")).toBe("weight");
    expect(getCategoryOf("c")).toBe("temperature");
    expect(getCategoryOf("L")).toBe("volume");
  });

  it("unknown returns undefined", () => {
    expect(getCategoryOf("xyz")).toBeUndefined();
  });
});

describe("getUnitsForCategory", () => {
  it("area includes Nepali traditional units", () => {
    const units = getUnitsForCategory("area");
    const keys = units.map((u) => u.key);
    expect(keys).toContain("ropani");
    expect(keys).toContain("aana");
    expect(keys).toContain("paisa");
    expect(keys).toContain("dam");
    expect(keys).toContain("bigha");
    expect(keys).toContain("kattha");
    expect(keys).toContain("dhur");
  });
});

describe("getCategories", () => {
  it("returns all 5", () => {
    expect(getCategories()).toEqual(["length", "weight", "area", "volume", "temperature"]);
  });
});

describe("getTraditionalNepaliUnits", () => {
  it("returns 7 area units (4 hill + 3 Terai)", () => {
    const trad = getTraditionalNepaliUnits();
    expect(trad).toHaveLength(7);
    const keys = trad.map((u) => u.key).sort();
    expect(keys).toEqual(["aana", "bigha", "dam", "dhur", "kattha", "paisa", "ropani"]);
  });
});

describe("AREA_UNITS data integrity", () => {
  it("ropani sub-units factor correctly (1 ropani = 16 aana = 64 paisa = 256 dam)", () => {
    const ropani = AREA_UNITS.find((u) => u.key === "ropani")!;
    const aana = AREA_UNITS.find((u) => u.key === "aana")!;
    const paisa = AREA_UNITS.find((u) => u.key === "paisa")!;
    const dam = AREA_UNITS.find((u) => u.key === "dam")!;
    expect(aana.toBase * 16).toBeCloseTo(ropani.toBase, 4);
    expect(paisa.toBase * 64).toBeCloseTo(ropani.toBase, 4);
    expect(dam.toBase * 256).toBeCloseTo(ropani.toBase, 4);
  });

  it("bigha sub-units factor correctly (1 bigha = 20 kattha = 400 dhur)", () => {
    const bigha = AREA_UNITS.find((u) => u.key === "bigha")!;
    const kattha = AREA_UNITS.find((u) => u.key === "kattha")!;
    const dhur = AREA_UNITS.find((u) => u.key === "dhur")!;
    expect(kattha.toBase * 20).toBeCloseTo(bigha.toBase, 4);
    expect(dhur.toBase * 400).toBeCloseTo(bigha.toBase, 4);
  });
});
