# Changelog

All notable changes to `ui-speed-power-space` will be documented in this file.

## [1.2.0] - 2026-12-19

### Changed
- Renamed `references/07-brutal-ai-pipeline.md` → `references/07-engineering-execution-pipeline.md` and standardized all terminology to principal-level, domain-authentic engineering language across docs, registries, templates, and package metadata.

### Added
- **Closed-Loop, Analysis-Based Optimization Framework** in `references/07-engineering-execution-pipeline.md`: `Baseline → Profile → Diagnose → Remediate → Re-Measure → Stop`, root-cause diagnostic matrix (`LCP`, `INP`, `CLS`, `TBT`, DOM/GPU frame drops, VRAM leaks, hydration mismatch), Impact × Confidence × Effort prioritization rubric, and PR Before/After Telemetry Delta table.

## [1.1.0] - 2026-12-19

### Added
- **Scalable Architecture & Folder Blueprints** (`references/10-scalable-architecture-and-folders.md`) covering 6 real-world project contexts (`monolith-inertia`, `nextjs-rsc`, `spa-vite`, `webgl-webgpu-studio`, `astro-editorial`, `monorepo-multiapp`), one-way import DAG laws, Rule of Three, split thresholds, naming standards, and growth evolution.
- **Machine-Readable Architecture Registry** (`registries/architectures.json`), integrated into `recommend-stack.mjs` (`--arch <id>`, `--list-architectures`, `--scaffold-tree`) and validated by `validate-registries.mjs`.
- **Testing Pyramid, RUM Observability & CI Playbook** (`references/11-testing-observability-and-ci.md`) + drop-in GitHub Actions template (`templates/ci-ui-gate.yml`).
- **Architecture & Barrel-Bloat Static Checks** in `scripts/audit-ui-budget.mjs` (flags large `index.*` barrels `>= 8` re-exports, monolithic files `> 450` lines, and page-to-page imports).

## [1.0.0] - 2026-12-19

### Added
- Initial open-source release with 3-pillar budgets (**Speed · Power · Space**), 10-Stage Evidence-Gated Engineering Pipeline, WebGL2/WebGPU/Motion optimization guide, Security/CSP/WCAG 2.2 AA guide, Power/Space ergonomics, 32-library registry (incl. shadcn/ui, React Bits, Aceternity UI, Canvas UI, OpenShaders, Awesome shadcn/ui), 8 contrast-verified OKLCH light+dark themes, and zero-dependency Node.js CLI tools (`audit-ui-budget`, `validate-registries`, `recommend-stack`, `install-skill`).
