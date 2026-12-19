# 10 — Scalable Architecture & Context-Driven Folder Structures

> **Law #1:** There is **NO single "best" folder structure** for every project. Copying an enterprise monorepo onto a 5-page landing site wastes weeks; stuffing a 40-module ERP into flat `components/` collapses in 2 months. **Pick the architecture strictly from your project context, team size, rendering model, and GPU needs.**

Machine-readable source: [`registries/architectures.json`](../registries/architectures.json) (run `node ./scripts/recommend-stack.mjs --type <type>`).

---

## 1. Decision Matrix: Pick the Exact Architecture for Your Context

| Project Context | Architecture ID | Primary Rendering | State Model | When to Upgrade Next |
| :--- | :--- | :--- | :--- | :--- |
| **Laravel+Inertia / Rails / Django Monolith** | `monolith-inertia` | Server-routed SSR/SPA hybrid | Server props + `useForm`/`useHttp` + deferred props | Move to `monorepo-multiapp` only if adding separate mobile/admin/docs apps |
| **Next.js App Router / Full-Stack React** | `nextjs-rsc` | React Server Components + Streaming | Server Actions/RSC + thin `'use client'` islands | Move shared UI to `packages/ui` when a 2nd app exists |
| **Standalone CSR SPA (Vite + React/Vue/Svelte)** | `spa-vite` | Lazy route chunks | One typed HTTP client + Query/SWR cache + tiny UI store | Split heavy verticals or add SSR only when SEO/LCP demands |
| **Creative 3D / WebGL / WebGPU Studio** | `webgl-webgpu-studio` | DOM shell + isolated pure-TS GPU engine | React/UI drives refs/uniforms; **zero** `setState` in `rAF`! | Add Web Worker (`OffscreenCanvas`) when compute stalls UI |
| **Marketing / Docs / Editorial Site** | `astro-editorial` | Static HTML / zero-JS default | Content collections + `client:visible`/`client:idle` islands | Stay here as long as possible (fastest possible architecture!) |
| **2+ Apps Sharing Design System (Enterprise)** | `monorepo-multiapp` | Per-app (`web`, `admin`, `docs`, `desktop`) | Per-app; shared `packages/tokens`, `packages/ui`, `packages/utils` | Never start here on Day 1 for a solo/small product! |

---

## 2. Copy-Paste Folder Blueprints (All 6 Contexts)

### A. `monolith-inertia` — Full-Stack Monolith (e.g. Laravel + Inertia v3 + React)
```text
resources/
├── css/
│   └── app.css                  # Single semantic OKLCH token sheet + print + reduced-motion
└── js/
    ├── app.tsx                  # Thin entrypoint (lazy import.meta.glob pages, NO inline JSX bloat)
    ├── types/                   # 1:1 DTOs & enums mirroring backend resources (<domain>.ts)
    ├── config/                  # Single nav manifest (drives Sidebar + Ctrl+K + RBAC/entitlements)
    ├── lib/                     # Pure framework-free utils (validators, math, sanitizers, formatters)
    ├── hooks/                   # Shared hooks (useDelayedLoading, useDebounce, useHotkeys)
    ├── layouts/                 # Persistent shells (app-layout, auth-layout, lazy boundaries)
    ├── components/
    │   ├── ui/                  # Accessible headless primitives (shadcn/Radix/Base UI)
    │   └── shared/              # Golden Kit built ONCE (DataTable, KpiStrip, DetailSheet,
    │                            #   FormShell, ConfirmDialog, DatePicker, Dropzone)
    ├── features/                # Vertical domain slices (business UI lives here!)
    │   └── <domain>/
    │       ├── <domain>-badges.tsx
    │       ├── <domain>-filters.tsx
    │       ├── <domain>-table.tsx
    │       ├── <domain>-detail-sheet.tsx
    │       ├── <domain>-form.tsx
    │       └── <domain>-workspace.tsx
    ├── pages/                   # THIN route shells (< 100 lines: <Head>, layout, delegates to feature)
    │   └── <domain>/
    │       └── index.tsx
    └── (generated)/             # Typed route helpers (e.g. actions/, routes/ — gitignored or CI-verified)
```
**Backend Mirror (Zero Mismatch):** Pair `resources/js/features/<domain>/` with backend vertical slices `app/Modules/<Domain>/{Actions,Http/{Controllers,Requests,Resources},Models,Policies,Queries,Services}/`.

---

### B. `nextjs-rsc` — Next.js App Router (Server Components + Thin Client Islands)
```text
src/
├── app/
│   ├── layout.tsx               # Fonts (next/font woff2), theme FOUC script w/ nonce, global providers
│   ├── (marketing)/             # Static / ISR public pages (zero auth session leakage!)
│   ├── (auth)/                  # Login, register, reset, MFA
│   └── (app)/                   # Authenticated app routes (loading.tsx + error.tsx + page.tsx)
│       └── <domain>/page.tsx    # Thin Server Component fetching data & passing serializable props
├── features/
│   └── <domain>/
│       ├── server/              # `import 'server-only'` queries, DTO mappers, Server Actions
│       ├── components/          # `'use client'` pushed strictly to interactive leaves!
│       └── schemas.ts           # Shared Zod/Valibot input schemas
├── components/
│   ├── ui/                      # Headless + tokenized primitives
│   └── shared/                  # Golden reusable widgets (direct leaf imports only!)
├── lib/
│   ├── server/                  # `server-only` env/auth/db/crypto helpers (NEVER imported by client!)
│   └── shared/                  # Pure universal helpers (formatters, validators, URL sanitizer)
├── hooks/
├── styles/tokens.css            # OKLCH light/dark/multi-theme tokens
└── types/
```
**Hard Rule:** Put `import 'server-only'` at the top of every file holding secrets, DB access, or private SDKs so accidental client imports fail the build immediately.

---

### C. `spa-vite` — Standalone CSR SPA (React / Vue / Svelte + Vite)
```text
src/
├── main.tsx                     # App bootstrap + global ErrorBoundary + theme init
├── router/                      # Lazy route tree + auth/role guards + Suspense fallbacks
├── api/
│   ├── client.ts                # Single typed fetch wrapper (base URL, AbortSignal, retry, 401/403/429)
│   └── query-keys.ts            # Centralized cache keys (TanStack Query / SWR)
├── stores/                      # Ephemeral UI state ONLY (sidebar, drafts, local cart — NOT server cache!)
├── features/
│   └── <domain>/
│       ├── api.ts               # Domain endpoints returning strict typed DTOs
│       ├── hooks.ts             # Domain queries/mutations with optimistic rollback
│       ├── schemas.ts           # Validation schemas
│       └── components/          # Domain workspace, table, form, detail drawer
├── components/
│   ├── ui/
│   └── shared/
├── lib/                         # Pure utils (zero framework imports)
├── styles/tokens.css
└── types/
```

---

### D. `webgl-webgpu-studio` — Creative 3D / WebGL2 / WebGPU / Shader Apps
> **Critical Architectural Split:** **Keep the GPU engine 100% framework-agnostic (zero React/Vue/Svelte imports inside `engine/`!).** UI frameworks re-render asynchronously and must never own the `requestAnimationFrame` loop.

```text
src/
├── engine/                      # Pure TypeScript GPU core (testable & portable!)
│   ├── renderer.ts              # WebGPU -> WebGL2 -> 2D/static capability negotiation + DPR cap
│   ├── lifecycle.ts             # visibilitychange + IntersectionObserver pause + context/device lost
│   ├── disposer.ts              # Centralized registry calling .dispose() / .destroy() on teardown
│   ├── math-pool.ts             # Pre-allocated vectors/matrices/typed arrays (0 GC in rAF!)
│   └── quality-ladder.ts        # Rolling frame-time monitor stepping DPR/shadows/MSAA down automatically
├── shaders/                     # Dedicated shader sources (typed imports)
│   ├── wgsl/                    # WebGPU WGSL shaders (16-byte uniform struct aligned!)
│   └── glsl/                    # WebGL2 GLSL vertex/fragment shaders
├── scenes/                      # Self-contained lazy-loaded scenes (one chunk per scene!)
│   └── <scene-name>/
│       ├── index.ts             # Mount/unmount/resize/setParams controller API
│       ├── geometry.ts          # InstancedMesh / Draco / Meshopt loaders
│       └── uniforms.ts          # Packed uniform updater
├── assets/
│   ├── models/                  # .glb compressed with Meshopt/Draco
│   ├── textures/                # .ktx2 / Basis Universal (NEVER raw 4K PNGs!)
│   └── decoders/                # Self-hosted WASM decoders (CSP-safe same-origin!)
├── components/
│   ├── ui/                      # Crisp accessible DOM HUD / controls
│   └── canvas/
│       └── gpu-viewport.tsx     # Thin lazy wrapper: ErrorBoundary + reduced-motion poster + aria-label
└── pages/                       # Normal fast HTML/CSS pages; lazy-import gpu-viewport only where needed!
```

---

### E. `astro-editorial` — Content / Docs / Marketing Site (Near-Zero JS)
```text
src/
├── content/                     # Zod-validated Markdown/MDX collections (blog, docs, changelog)
├── content.config.ts            # Strict content schemas
├── layouts/                     # BaseLayout (CSP, meta, fonts, theme), DocsLayout, PostLayout
├── sections/                    # Composable editorial bands (Hero, Features, Pricing, FAQ)
├── components/                  # Zero-JS static components by default
├── islands/                     # Interactive islands ONLY (`client:visible`, `client:idle`, `client:load` max 1!)
├── styles/tokens.css
└── pages/
```

---

### F. `monorepo-multiapp` — Enterprise Multi-App Workspace (`pnpm` + Turborepo)
*Adopt ONLY when 2+ apps genuinely share code (e.g., Web + Admin + Docs + Desktop).*
```text
├── apps/
│   ├── web/                     # Customer-facing app (follows A, B, or C internally)
│   ├── admin/                   # Internal control plane
│   ├── docs/                    # Editorial docs (follows E)
│   └── desktop/                 # Optional Electron / Tauri shell
├── packages/
│   ├── tokens/                  # OKLCH CSS variables + Tailwind preset (single source of truth!)
│   ├── ui/                      # Shared accessible primitives (NO barrel export — subpath `exports` map!)
│   ├── utils/                   # Pure typed math/validators/sanitizers
│   ├── contracts/               # Shared OpenAPI / Zod DTOs between backend & frontend
│   └── config/                  # Shared tsconfig, lint, format, test configs
├── package.json
└── pnpm-workspace.yaml
```
**Monorepo Performance Secret:** Use granular `package.json` `"exports"` subpath maps (`@acme/ui/button`, `@acme/ui/dialog`) — **never** a single root barrel `@acme/ui` that bundles the entire design system into every app!

---

## 3. Universal Dependency Law (One-Way DAG — Zero Spaghetti)

Every architecture above obeys this strict **left-to-right** import rule:

```text
pages/routes  ──►  features/<domain>  ──►  components/shared  ──►  components/ui  ──►  lib / types
                        │
                        └──X (FORBIDDEN)──► features/<other-domain> internals
pages/<A>     ──X (FORBIDDEN)──► pages/<B>
engine/       ──X (FORBIDDEN)──► React / Vue / Svelte / UI components
lib/          ──X (FORBIDDEN)──► DOM / framework / API globals
```

### Enforce Automatically
- **Rule of Three:** Do NOT promote a piece to `components/shared/` on day 1. Keep it inside `features/<domain>/` until a **2nd or 3rd** real feature needs it!
- **Decomposition Thresholds (Prevent Oversized Monolithic Files):**
  - Route/page shell: **`≤ 100` lines**
  - Typical UI component: **`≤ 250–300` lines** (split sub-sections or custom hook if larger)
  - Hard audit warning: **`> 450` lines** in a single source file (flagged automatically by `audit-ui-budget.mjs`!)
  - Pure utility module: split by cohesive domain concern (`currency.ts`, `url-safety.ts`, `gstin.ts`) — never one giant `helpers.ts` junk drawer!
- **No Giant Barrel Files (`index.ts`):** Flagged automatically by `audit-ui-budget.mjs` when an `index.*` file re-exports `≥ 8` modules. Import leaf files directly!
- **Co-location Rule:** Keep component-specific tests, sub-parts, and schemas right next to the feature they serve so deleting a feature removes 1 folder cleanly with zero orphaned files.

---

## 4. Naming Conventions (Pick Once, Enforce Forever)

| Artifact | Convention | Example |
| :--- | :--- | :--- |
| Folders & files | `kebab-case` (consistent across OS/Linux CI!) | `billing-workspace.tsx`, `use-delayed-loading.ts` |
| React/Vue/Svelte components | `PascalCase` symbol inside file | `export function BillingWorkspace(...)` |
| Pure hooks / composables | `use-*` | `use-hotkeys.ts` (`useHotkeys`) |
| Types / schemas / validators | `<domain>.ts` / `<domain>.schema.ts` | `invoice.ts`, `invoice.schema.ts` |
| GPU shaders | `<effect>.<stage>.wgsl` / `.glsl` | `fluid.compute.wgsl`, `glass.frag.glsl` |
| Tests | `<name>.test.ts(x)` or `<name>.spec.ts` | `pricing.test.ts`, `checkout.spec.ts` |

*(Consistency beats personal preference: if a host project already uses `PascalCase` component filenames, follow the host project — never run a pointless rename PR.)*

---

## 5. Folder Growth Evolution (Don't Over-Engineer Day 1)

```text
Stage 0 (Prototype, 1-3 screens)     -> flat components/ + lib/ + styles/tokens.css
Stage 1 (Product, 4-15 screens)      -> components/ui/ + components/shared/ + features/<domain>/ + thin pages/
Stage 2 (Scale, 15-50+ screens)      -> Strict DAG lint rules + subpath exports + lazy feature chunks + automated E2E
Stage 3 (Multi-App Organization)     -> pnpm/Turborepo monorepo sharing tokens/ui/contracts/config
```

Start at **Stage 1** for real products (Stage 0 only for throwaway spikes). Promote to Stage 2/3 **only when real complexity arrives**.
