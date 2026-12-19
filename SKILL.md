---
name: ui-speed-power-space
description: Open-source portable UI/UX engineering skill & 10-stage evidence-gated execution pipeline built on SPEED (CWV, bundles, caching), POWER (battery, CPU/GPU, WebGL/WebGPU, shaders, motion), and SPACE (memory, VRAM, density, viewport safety). Includes extensible UI/WebGL/WebGPU library, OKLCH theme, and scalable architecture registries plus zero-dependency Node.js CLI tooling. Use when building, redesigning, optimizing, auditing, or scaling any web UI, design system, dashboard, landing page, or WebGL/WebGPU experience.
---

# UI Speed · Power · Space — Engineering Execution Skill

> **Mission:** Deliver cohesive, maintainable, accessible, secure, and quantitatively optimized interfaces across any web stack — driven by **profiling evidence, explicit budgets, and live browser verification**.

---

## 1. The Three Top Pillars (Hard Budgets)

| Pillar | What You Protect | Hard Target Budgets |
| :--- | :--- | :--- |
| **SPEED** | Network bytes, parse/compile time, main thread, perceived latency | `LCP ≤ 2.5s` (target `≤ 1.5s`) · `INP ≤ 200ms` (target `≤ 100ms`) · `TBT ≤ 50ms` · `CLS ≤ 0.05` (target `0`) · Initial JS `≤ 170 KB` gzip · Single chunk `≤ 450 KB` raw · Delayed skeletons `200ms` / `350ms` |
| **POWER** | Battery life, thermals, GPU fill-rate, frame budget, idle cost | `60fps` (`16.6ms`) / `120fps` (`8.3ms`) · Composite-only CSS motion (`transform`, `opacity`, `clip-path`) · Zero idle `rAF`/polling when hidden · `DPR ≤ 2` desktop / `≤ 1.5` mobile · `powerPreference: 'low-power'` by default |
| **SPACE** | RAM, VRAM, DOM nodes, density, viewport safety | Active DOM `< 1,500` nodes · Virtualize `> 100` rows · Dispose 100% of GPU buffers/textures/listeners/objectURLs · Zero horizontal overflow at `1440/1024/720/390/320px` · `40px` Standard / `32px` High-Density rows · `≥ 44×44px` touch targets |

---

## 2. Progressive Router (Load Only What You Need)

| Domain / Need | Read |
| :--- | :--- |
| Tokens, OKLCH colors, dark/multi-theme, typography, density, z-index | [`references/01-consistency-and-tokens.md`](references/01-consistency-and-tokens.md) |
| Stack-adaptive architecture, leaf imports, 6-state gate, forms, confirms | [`references/02-architecture-and-6-states.md`](references/02-architecture-and-6-states.md) |
| Bundles, code splitting, icons, `woff2` fonts, WebP/AVIF, Brotli, CWV, Lighthouse | [`references/03-speed-bundles-and-cwv.md`](references/03-speed-bundles-and-cwv.md) |
| **WebGL2 / WebGPU / WGSL / Three.js**, instancing, KTX2/Draco, disposal, motion | [`references/04-webgl-webgpu-and-motion.md`](references/04-webgl-webgpu-and-motion.md) |
| CSP (prod + dev HMR!), XSS, uploads, WCAG 2.2 AA, stress test, browser QA | [`references/05-security-a11y-and-verify.md`](references/05-security-a11y-and-verify.md) |
| Density modes, keyboard-first UX, `Ctrl+K`, undo, offline, mobile-native | [`references/06-power-and-space-ergonomics.md`](references/06-power-and-space-ergonomics.md) |
| **10-Stage Evidence-Gated Pipeline**, analysis-based optimization, diagnostic matrix, 0–100 scorecard | [`references/07-engineering-execution-pipeline.md`](references/07-engineering-execution-pipeline.md) |
| **UI & GPU Library Ecosystem** (`shadcn/ui`, `React Bits`, `Aceternity`, `Canvas UI`, `OpenShaders`, custom additions) | [`references/08-ui-library-ecosystem.md`](references/08-ui-library-ecosystem.md) |
| **8 OKLCH Multi-Theme Catalog** + automated WCAG contrast guarantee | [`references/09-multi-theme-catalog.md`](references/09-multi-theme-catalog.md) |
| **Scalable Architecture & Folder Blueprints** (Monolith, Next RSC, SPA, WebGL/WebGPU Studio, Astro, Monorepo + DAG laws) | [`references/10-scalable-architecture-and-folders.md`](references/10-scalable-architecture-and-folders.md) |
| **Testing Pyramid, RUM Observability & CI Gates** (+ drop-in GitHub Actions workflow) | [`references/11-testing-observability-and-ci.md`](references/11-testing-observability-and-ci.md) |
| Machine-readable registries (user-extensible!) | [`registries/ui-libraries.json`](registries/ui-libraries.json) · [`registries/themes.json`](registries/themes.json) · [`registries/architectures.json`](registries/architectures.json) |
| Zero-dependency CLI tools | [`scripts/audit-ui-budget.mjs`](scripts/audit-ui-budget.mjs) · [`scripts/recommend-stack.mjs`](scripts/recommend-stack.mjs) · [`scripts/validate-registries.mjs`](scripts/validate-registries.mjs) · [`scripts/install-skill.mjs`](scripts/install-skill.mjs) |

---

## 3. The 10-Stage Evidence-Gated Execution Pipeline

```text
 1. DISCOVER      -> Inspect package manifest, build config, CSS tokens, existing kit. Preserve host conventions.
 2. ARCHITECT     -> Pick context-matched folder blueprint (`recommend-stack.mjs --arch`) + ONE primary kit + max 1-2 accents. Lock density.
 3. CONTRACT      -> Strict TypeScript DTOs/enums (zero `any`). Pure framework-free utils & math.
 4. TOKENS        -> Pick a WCAG-verified OKLCH theme (`registries/themes.json`). Zero raw hex colors.
 5. ASSEMBLE      -> Direct leaf imports ONLY. Thin route shell (< 100 lines). Colocate in `features/<domain>/`.
 6. STATE MATRIX  -> Ideal · Loading (200ms/350ms) · Empty+CTA · Error+Code+Retry · Overflow · Optimistic.
 7. OPTIMIZE      -> Profile first; apply lazy splits, icon tree-shaking, WebGL/WebGPU DPR/pause/disposal, composite-only motion.
 8. HARDEN        -> Nonce CSP (prod + dev HMR), XSS/URL/upload safety, WCAG 2.2 AA, focus restoration.
 9. BOUNDARY QA   -> 1-char, 120-char, 0, 999M, RTL, Indic, offline, 429, broken images, reduced motion.
10. VERIFY + GATE -> Lint · Typecheck · Build · `audit-ui-budget.mjs` · Real browser · 0-100 Scorecard.
```

**Release Gate:** Total Scorecard **`≥ 88/100`**, **zero** Release Blockers, and **Security = `15/15`**. See [`references/07-engineering-execution-pipeline.md`](references/07-engineering-execution-pipeline.md).

---

## 4. Non-Negotiable Release Blockers

- ❌ Barrel re-exports dragging heavy modals/pickers/charts/3D engines into initial entry bundles.
- ❌ `import * as Icons`, unoptimized multi-MB media/textures, or redundant `.woff` alongside `.woff2`.
- ❌ Inconsistent mixing of 3+ UI kits, multiple icon stroke weights, or raw hex colors outside semantic tokens.
- ❌ Mounting WebGL/WebGPU eagerly, missing `.dispose()` / `.destroy()`, ignoring `contextlost` / `device.lost`, or spinning `rAF` while hidden/offscreen.
- ❌ Production CSP missing `script-src` nonce/`object-src 'none'`, **or** dev CSP omitting bundler HMR origins in `style-src`/`font-src`/`img-src`/`connect-src`.
- ❌ Animating layout/paint properties (`width`, `height`, `top`, `left`, `margin`, `box-shadow`, `blur`).
- ❌ Unvirtualized `1,000+` row DOM tables, `any` types, silent failed mutations, or unconfirmed destructive deletes.
- ❌ Claiming "verified" without running lint, typecheck, production build, `audit-ui-budget.mjs`, and real-browser console/CSP/network checks.
