# 11 — Testing Pyramid, Observability (RUM) & Automated CI Gates

> **Goal:** Detect regressions, layout defects, bundle bloat, security vulnerabilities, and device-level bottlenecks **automatically in CI before release**, rather than discovering them in production.

---

## 1. The Practical UI Testing Pyramid (No Hollow `it.todo` Tests!)

| Layer | Tooling Examples | What to Test | Target Share |
| :--- | :--- | :--- | :---: |
| **1. Unit (Pure Logic)** | Vitest / Node test runner | Currency/tax math, validators, URL sanitizers, parsers, state reducers, WGSL/math helpers | **~60%** (fast, `< 2s`) |
| **2. Component Interaction** | Testing Library (React/Vue/Svelte) | Accessible roles/names, 6 states (loading/empty/error/ideal/overflow/optimistic), form errors, keyboard focus/Esc, confirm dialogs | **~25%** |
| **3. E2E + Visual + A11y** | Playwright (+ `@axe-core/playwright`) | Auth, primary user journeys, mobile (`390×844`) & desktop (`1440×900`) viewports, **0 console errors, 0 CSP violations, 0 failed network requests**, horizontal overflow check | **~15%** |
| **4. GPU / WebGL / WebGPU Smoke** | Playwright (software WebGL/SwiftShader or hardware CI) | Canvas mounts lazily, reduced-motion shows static fallback, route unmount calls `.dispose()`/`.destroy()` with no leaked contexts | Targeted on 3D routes |
| **5. Static & Contract Checks** | TypeScript strict + Oxlint/ESLint + `audit-ui-budget.mjs` | Zero `any`, direct leaf imports, chunk sizes, WCAG contrast, backend↔frontend DTO schema parity | **100% of PRs** |

**Rule:** Query elements by **role and accessible name** (`getByRole('button', { name: /delete/i })`), never brittle CSS class selectors or internal component state!

---

## 2. Production Observability & Real-User Monitoring (RUM)

Lab Lighthouse tests your fast dev machine — **RUM measures real users on slow phones and 4G networks**.

1. **Core Web Vitals Telemetry (`web-vitals`):**
   - Report `LCP`, `INP`, `CLS`, `TTFB`, `FCP` (p75 per route!) using `navigator.sendBeacon()` so it never blocks page unload.
   - Sample cleanly (e.g. `10–25%` of high-traffic sessions) to keep ingest cost tiny.
2. **Privacy-Safe Error Boundaries:**
   - Wrap top-level app shell, each route section, and every WebGL/WebGPU viewport in Error Boundaries with a friendly retry UI + trace/correlation ID.
   - **Never ship PII** (passwords, tokens, medical/financial inputs, query-string secrets) in error breadcrumbs or session replays — scrub before transmit!
3. **WebGL / WebGPU Failure Telemetry:**
   - Track anonymous counts of `webgpu-unavailable` (fallback triggered), `webglcontextlost`, `device.lost`, and rolling FPS bucket `< 30fps` so you know which real devices struggle.
4. **Bundle-Diff Tracking on PRs:**
   - Compare gzipped entry & route chunk sizes before vs after every PR — block silent `+50 KB` entry bloat!

---

## 3. Automated CI Gate (Drop-In Template)

Copy [`templates/ci-ui-gate.yml`](../templates/ci-ui-gate.yml) into `.github/workflows/ui-gate.yml` on any project. It enforces:
1. Linter & formatter check (`deny warnings`)
2. Strict TypeScript check (`tsc --noEmit`)
3. Unit / component tests
4. Production build (zero chunk-size warnings)
5. `audit-ui-budget.mjs --strict` (Speed · Power · Space · WebGL/WebGPU · Security · Architecture barrel & file-size checks)
6. `npm audit --omit=dev` (supply-chain vulnerability gate)
7. Ready-to-uncomment hooks for Playwright E2E and Lighthouse CI (`lhci`)!

---

## 4. Verification Checklist

- [ ] Pure logic unit-tested (edge cases: `0`, negatives, decimals, malformed strings, XSS URLs).
- [ ] Critical flows covered by E2E asserting **0 console/CSP/network errors**.
- [ ] CI runs lint, typecheck, build, `audit-ui-budget.mjs --strict`, and `npm audit --omit=dev`.
- [ ] Production error reporting scrubs PII/secrets and tracks trace IDs.
- [ ] Core Web Vitals p75 tracked in real production traffic (or explicitly listed as pending).
