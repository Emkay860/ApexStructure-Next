# ApexStructure Next

A new structural-engineering workbench started from the [production-readiness roadmap](docs/production-readiness-roadmap.md). It is a separate codebase from ApexStructure-CAD.

## Current build

This first preview provides:

- A responsive project workspace with Guided and Expert modes.
- Project metadata and a structured, unverified design-basis record for regulatory, concrete, loading, product, and geotechnical references.
- A 2D grid editor with column and beam placement, element selection, section-label editing, and removal.
- Five-storey geometry authoring, with per-storey editing and an option to copy the current layout to the next storey.
- Basic geometry/reference validation and local browser draft persistence.
- Light and dark themes.

**This is a model-authoring preview.** Five-storey support covers repeated 2D floor plans with columns and beams only. It does not model vertical column segments, slabs, walls, stairs, foundations, or roof systems, and does not perform structural analysis, member design, geotechnical design, reinforcement detailing, or construction-document generation. Geometry findings are not engineering checks. Do not use it for design decisions or construction. The local draft is stored only in the current browser and device; it is not cloud backed up.

The analysis, design, and drawing areas remain disabled until the corresponding engineering verification and traceability gates are implemented. A design-basis option records user intent only; it does not indicate code compliance.

The first standards registry is documented in [docs/design-basis.md](docs/design-basis.md). It distinguishes the Nigerian National Building Code and state adoption from the concrete design method. BS 8110-1:1997 and NCP 1:1973 can be recorded as references only; neither calculation profile is implemented by this preview.

## Run locally

Requirements: Node.js 20 or later and npm.

```sh
npm install
npm run dev
```

Open the local address printed by Vite. The project can also be built with `npm run build` and served with `npm run preview`.

## Product direction

The roadmap prioritizes Nigerian project-basis configuration, unit-safe and reproducible calculations, a verified global structural model, traceable member and foundation design, coordinated drawing outputs, guided and expert workflows, project recovery, and release validation. See [docs/production-readiness-roadmap.md](docs/production-readiness-roadmap.md).

## Engineering safety and contribution

Do not add engineering calculations or labels such as “pass”, “safe”, or “code-compliant” without a method specification, applicable standard reference, independent benchmark cases, regression coverage, and review by qualified structural engineers. Each result must preserve its exact inputs, method/profile revision, units, governing cases, warnings, and intermediate values. A failed or stale result must never yield a construction-issue drawing.

Contributions should be focused, with one feature or fix per commit. Include the affected scope, validation evidence, known limits, and whether an engineer reviewed calculation behavior. See GitHub Issues for planned work.
