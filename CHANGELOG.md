# Changelog

## [2.1.0](https://github.com/l3lackcurtains/nepali-units-pro-max/compare/v2.0.0...v2.1.0) (2026-11-28)


### Features

* add core unit conversion functions and formatting utilities ([867562c](https://github.com/l3lackcurtains/nepali-units-pro-max/commit/867562c81d747aa26ff1d375395405ca3a78ab6e))
* modernize toolchain and fix correctness issues for 2026-2027 ([5f18f09](https://github.com/l3lackcurtains/nepali-units-pro-max/commit/5f18f0932b9d0d4a75dc79397d647f32f4c1346a))

## [2.0.0] - 2026-11-28

> **Major release.** Compound parsing and formatting changed, and `getUnitsForCategory` now throws instead of returning `undefined`. Read the *Changed (BREAKING)* list below before upgrading.

### Added
- `getUnitInCategory(query, category)` — category-scoped unit lookup. It was documented in
  `llms.txt` but did not exist in the source; it is now implemented and exported.
- Devanagari labels (`labelNe`) for the 20 units that had none, so Nepali-locale output is
  actually Devanagari (`formatUnit(5, "yd", { locale: "ne" })` used to return `"Yard"`).
- New aliases: `m²`, `km²`, `ft²`, `yd²`, `m³` (superscript forms), `square metres`,
  `square meters`, `square kilometres`, `square kilometers`.
- `fold()` now strips the Devanagari nukta (U+093C), so `getUnit("क़ठ्ठा")` resolves, and
  tolerates trailing commas.

### Fixed
- **The compound parser silently flipped the sign of non-first segments** — `"5 ropani -3 aana"`
  parsed as **+3 aana** (2639.09 m²) instead of −3 (2448.31 m²).
- **The compound parser mis-parsed thousands separators** — `"1,234 ropani"` parsed as
  **234 ropani** (119 045 m²) instead of 1 234 ropani (627 785 m²).
- **`formatCompound` could emit a non-canonical compound** — `formatCompound(7.94)` produced
  `"4 Dam"` (4 dam = 1 paisa), which re-parses to a different area. A carry-normalisation pass
  now guarantees the output is always canonical.
- **`formatCompound` mis-formatted negative areas** — `Math.floor` floors toward −∞, so
  `formatCompound(-2625.4)` produced `"-6 Ropani 13 Aana 1 Paisa 2.89 Dam"`. Now the magnitude
  is decomposed and the sign prefixed, so `formatCompound` round-trips `parseCompound`.
- **`convertUnit` did not resolve aliases** — the temperature branch ran before the key lookup,
  so `convertUnit(0, "temperature", "C", "F")` returned `NaN` although `convert(0, "C", "F")`
  correctly returned 32.
- **`convert` hid unit errors behind `NaN`** — `convert(NaN, "xyz", "m2")` returned `NaN`
  instead of reporting the unknown unit.
- **`formatUnit` silently produced `" Ropani"` for `NaN` / `Infinity`** instead of throwing.
- **`parseUnit` rejected a leading `+`** (`"+5 ropani"` → `null`).
- **`getUnitsForCategory` returned `undefined` for an unknown category**, violating its declared
  return type. Now throws a `TypeError`.
- Seven `@example` blocks in `src/` documented outputs the code did not produce
  (`parseCompound("5 ropani 3 aana 2 paisa").m2` was documented as `2625.40`, the real value is
  `2654.986875`). All examples are now machine-verified.

### Changed (BREAKING)
- Negative segments in a compound expression now keep their sign.
- `formatCompound` output is always canonical (`"4 Dam"` → `"1 Paisa"`), and negative inputs
  keep the correct magnitude.
- `getUnitsForCategory` throws a `TypeError` for an unknown category instead of returning
  `undefined`.
- `convertUnit` now accepts aliases; previously-NaN alias calls work.
- `convert` validates the unit before the value, so unknown-unit calls now throw a `TypeError`.
- `formatUnit` throws a `RangeError` for non-finite values.
- Nepali-locale `formatUnit` now renders Devanagari for every unit.

### Post-release review
- CI, release and `prepublishOnly` now run `npm run build` **before** `npm run lint`. `dist/` is gitignored, so publint on a fresh checkout previously failed with seven missing-file errors.

### Tooling
- Toolchain upgraded to the 2026 stack: **tsup 9**, **TypeScript 6**, **Vitest 5**, Node **≥ 22**,
  ES2022 target.
- `exports` map restructured to per-condition types (`import` → `.d.ts`, `require` → `.d.cts`) —
  CommonJS consumers on `moduleResolution: node16` no longer receive ESM type declarations.
- `tsconfig.json`: ES2022 target/lib, `moduleDetection: force`, `verbatimModuleSyntax: true`.
- Added a GitHub Actions CI workflow: typecheck → test → **publint** → build, on Node 22 and 24.
- Added `publint` as a devDependency and a `npm run lint` script — it catches packaging mistakes
  (bad `exports` maps, missing files, wrong `main`/`types`) before they reach a registry.

## [1.0.0]

- Initial release.
