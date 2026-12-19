# 07 — Evidence-Gated Engineering Pipeline & Analysis-Based Optimization

> **Objective:** Replace guesswork and unverified AI-generated output with a **repeatable, telemetry-driven frontend engineering discipline**. Every architectural decision, performance optimization, GPU effect, and UI component is justified by **measurements, domain constraints, and reproducible verification**.

---

## 1. The 10-Stage Evidence-Gated Engineering Pipeline

```text
 1. DISCOVER      -> Inspect package manifest, build pipeline, tokens, and existing kit. Preserve host conventions.
 2. ARCHITECT     -> Select context-matched folder blueprint, primary UI kit, and density mode.
 3. CONTRACT      -> Define strict TypeScript DTOs/enums (zero `any`) and pure framework-free utilities.
 4. TOKENS        -> Bind WCAG-verified OKLCH semantic tokens (`registries/themes.json`). Zero raw hex literals.
 5. ASSEMBLE      -> Enforce direct leaf imports, thin route shells (<= 100 lines), and feature colocation.
 6. STATE MATRIX  -> Implement all 6 states: Ideal · Loading (200/350ms) · Empty · Error · Overflow · Optimistic.
 7. OPTIMIZE      -> Profile bottlenecks first; apply bundle splits, GPU budgets, disposal, and composite motion.
 8. HARDEN        -> Enforce nonce CSP (prod + dev HMR), XSS/URL/upload safety, WCAG 2.2 AA, and focus control.
 9. BOUNDARY QA   -> Stress-test extreme strings, numeric limits, empty/huge lists, RTL/Indic, offline, and 4xx/5xx.
10. VERIFY + GATE -> Run lint, typecheck, build, static audit, live browser checks, and release scorecard.
```

---

## 2. Closed-Loop, Analysis-Based Optimization Cycle

Never apply performance refactors speculatively. Follow the **Measure → Profile → Diagnose → Remediate → Re-Measure** loop:

```text
1. BASELINE     -> Capture production build chunk sizes, CWV lab metrics, and GPU frame times (never dev mode).
2. PROFILE      -> Locate the largest blocking phase using Flamechart, Network Waterfall, Bundle Analyzer, or GPU Timer.
3. DIAGNOSE     -> Classify the bottleneck: Network | Parse/Compile | Main-Thread JS | Layout/Paint | VRAM/Draw Calls.
4. REMEDIATE    -> Apply the single highest-impact fix targeting the measured root cause.
5. RE-MEASURE   -> Re-run the identical benchmark under matching CPU/network throttling; record exact before/after delta.
6. STOP RULE    -> Stop micro-optimizing once all Pillar Budgets pass with safe headroom; record any trade-offs.
```

### Root-Cause Diagnostic Matrix

| Observed Symptom | Diagnostic Tool / Signal | Common Root Cause | Targeted Remediation |
| :--- | :--- | :--- | :--- |
| **`LCP > 2.5s`** | DevTools Performance + Network Waterfall (TTFB vs Load vs Render Delay) | Render-blocking stylesheet/script, unoptimized hero image, missing `fetchpriority="high"`, client waterfall | Inline critical theme rules, preload LCP media + WOFF2 fonts, convert to WebP/AVIF, eliminate client fetch waterfall via SSR/preload |
| **`INP > 200ms`** | Chrome Performance Long Tasks / LoAF (`Long Animation Frames`) | Heavy JS bundles, unvirtualized lists, synchronous filtering/sorting, state lifted to page root | Code-split routes/modals, virtualize `> 100` rows, debounce inputs, colocate state, offload heavy compute to Web Workers |
| **`CLS > 0.05`** | Performance Layout Shift entries (`layout-shift` API) | Images/videos missing dimensions, webfont swap metric mismatch, dynamically injected banners | Add explicit `width`/`height` or `aspect-ratio`, metric-matched fallback fonts, reserve space for banners and skeletons |
| **`TBT > 150ms`** | Lighthouse Treemap / Rollup/Rolldown Bundle Visualizer | Barrel re-exports, wildcard icon imports, eager chart/editor/3D imports | Enforce direct leaf imports, direct per-icon imports or pre-transform plugin, lazy-load heavy secondary dependencies |
| **Frame drops `< 60fps` (DOM)** | DevTools Rendering → Paint Flashing & Layer Borders | Animating `width`/`height`/`top`/`left`/`box-shadow`/`filter: blur()`, excessive `will-change` | Restrict animations to `transform`/`opacity`/`clip-path`, remove unnecessary layer promotions |
| **Frame drops / High GPU (WebGL/WebGPU)** | Spector.js / WebGPU Timestamp Queries / Frame Time p95 | Excessive DPR (`3×`), high draw calls, unbatched meshes, overdraw, `backdrop-filter` over live canvas | Cap DPR (`≤ 2` desktop / `≤ 1.5` mobile), use `InstancedMesh`, pause offscreen/hidden loops, remove blur over active canvas |
| **Growing RAM / Context Lost** | Chrome Heap Snapshot (detached DOM) + GPU Memory Monitor | Un-revoked `objectURL`s, uncleaned listeners/observers, missing `.dispose()` / `.destroy()` | Centralize teardown registry, call `.dispose()` / `.destroy()` on unmount, eliminate per-frame allocations inside `rAF` |
| **Hydration Mismatch (SSR)** | React/Framework console warnings | Client-only APIs (`window`, `Date.now()`, `Math.random()`) or unresolved `<Suspense>` in SSR | Guard client-only mounts cleanly, keep SSR fallback HTML identical to initial client render |

### Prioritization Rubric (Impact × Confidence × Effort)
Rank every optimization candidate before touching code:
1. **P0 — Critical Correctness / Security / Blocker:** CSP violations, XSS sinks, missing GPU disposal, leaked contexts, layout overflow, contrast `< 4.5:1`.
2. **P1 — High Measured Impact, Low Risk:** Wildcard icon imports, barrel leaks (`> 100 KB`), unoptimized hero images, missing `width`/`height`, unvirtualized large lists, idle `rAF` loops.
3. **P2 — Moderate Impact, Targeted:** Vendor chunk tuning, `.woff` duplicate removal, Brotli pre-compression, `content-visibility: auto` on below-the-fold sections.
4. **Defer — Speculative Micro-Tuning:** Premature memoization without profile evidence, rewriting working styling engines, splitting clean small files.

---

## 3. Architectural Cohesion & Code Quality Standards

1. **Cohesive Component System:** Standardize on one primary accessible UI kit, one icon stroke family, one radius scale, and one motion easing curve set. Limit expressive motion or shader accents to 1–2 intentional focal points per screen.
2. **Domain-Matched Theming:** Select a deliberate OKLCH palette from [`registries/themes.json`](../registries/themes.json) aligned with product domain, audience, and readability requirements — avoid decorative gradients that reduce text contrast.
3. **Evidence-Based Verification:** Never report checks, performance metrics, responsiveness, or zero-error claims without running the corresponding tool/command and inspecting its actual output.
4. **Complete Implementation Integrity:** Eliminate placeholder handlers, empty `catch` blocks, misleading stub controls, and hollow `it.todo` tests presented as coverage.
5. **Respect Host Conventions:** Preserve the repository's existing framework, state model, routing, and CSS architecture unless a documented correctness or security defect requires deviation.
6. **Explicit Failure Recovery:** Surface clear, recoverable UI states for failed uploads, HTTP `401/403/422/429/500`, offline transitions, `webglcontextlost`, and `device.lost`.

---

## 4. Multi-Agent Verification Split (Optional for Large Releases)

When delegating across multiple agents, assign non-overlapping ownership and separate implementation from final audit:

| Role | Scope | Deliverable |
| :--- | :--- | :--- |
| **Implementation Engineer** | Feature code under `features/<domain>/` | Passing Stages 1–6 |
| **Performance & Graphics Engineer** | Code splits, chunk budgets, WebGL/WebGPU profiling & disposal | Before/after telemetry delta + `audit-ui-budget.mjs --strict` |
| **Security & Accessibility Reviewer** | Read-only audit of CSP, XSS, uploads, WCAG 2.2 AA, keyboard flows | Prioritized `file:line` findings with concrete remediations |
| **Browser Verification QA** | Live checks at `1440×900`, `1024×768`, `720×800`, `390×844` (light + dark + boundary data) | Screenshots + console, CSP, and network evidence |

---

## 5. Quantitative Release Scorecard (0–100)

| Pillar / Domain | Weight | Minimum Pass | Disqualifying Defect |
| :--- | :---: | :---: | :--- |
| **SPEED** (LCP / INP / CLS / TBT / Bundles) | 25 | `≥ 22/25` | Unjustified chunk `> 450 KB`, dev-mode benchmarks, preventable CLS |
| **POWER** (Frame Budget / GPU / Battery) | 20 | `≥ 17/20` | Missing `.dispose()`/`.destroy()`, idle `rAF`, `DPR > 2`, layout-thrashing animation |
| **SPACE** (RAM / VRAM / DOM / Density) | 15 | `≥ 13/15` | Horizontal overflow, unvirtualized `> 1,500` DOM nodes, `objectURL` leak |
| **SECURITY** (CSP / XSS / Uploads / Cache) | 15 | `15/15` | **Zero tolerance:** XSS sink, broken prod/dev CSP, secret exposure, unsafe SVG |
| **ACCESSIBILITY** (WCAG 2.2 AA / Keyboard) | 15 | `≥ 13/15` | Contrast `< 4.5:1`, missing icon-button `aria-label`, broken focus handling |
| **CONSISTENCY** (Tokens / 6-State / Cohesion) | 10 | `≥ 8/10` | Missing core state, raw hex proliferation, mismatched toolbar control heights |

**Release Gate:** Total **`≥ 88/100`**, **zero** Release Blockers, and **Security = `15/15`**.

---

## 6. Before / After Telemetry Delta Template

Record measurable evidence in PR descriptions or optimization summaries:

```markdown
| Metric | Before | After | Delta | Method / Viewport |
| :--- | :---: | :---: | :---: | :--- |
| Entry JS (gzip) | — KB | — KB | —% | `npm run build` |
| Largest Route Chunk (raw) | — KB | — KB | —% | `npm run build` |
| LCP / INP / TBT / CLS | — | — | — | Lighthouse Mobile (prod build) |
| Active DOM Nodes | — | — | — | DevTools Elements |
| GPU Draw Calls / p95 Frame | — | — | — | Spector.js / Perf Monitor |
| Console / CSP / Net Errors | — | — | — | Live browser (1440 / 720 / 390) |
```

## 7. Required Engineering Handoff Report

1. **Checks executed & exact results** (`lint`, `typecheck`, `tests`, `build`, `audit-ui-budget.mjs`, live browser viewports).
2. **Skipped checks & rationale** (explicitly disclose anything unexecuted).
3. **Key measurements & deltas** (bundle sizes, error counts, Lighthouse/Web Vitals scores if measured).
4. **Residual risks & follow-ups** (concise, concrete next actions).
