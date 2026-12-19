# 08 — UI, Motion & WebGL/WebGPU Library Ecosystem Guide

> **Source of Truth:** [`registries/ui-libraries.json`](../registries/ui-libraries.json) — machine-readable, validated by `npm run validate`, and built so **you can add your own favorite libraries manually in 10 seconds**.

---

## 1. Cohesive Library Selection Rule

Pick **at most one** library per role per project:

| Role | Pick ONE Primary | Optional Accent (Max 1–2) |
| :--- | :--- | :--- |
| **Headless A11y Foundation** | `radix-ui` / `base-ui` / `react-aria` (React), `bits-ui` (Svelte), `reka-ui` (Vue) | — |
| **Owned UI Kit** | `shadcn-ui` / `coss-origin-ui` / `daisyui` | `kibo-ui` (lazy heavy blocks only) |
| **Creative & Motion Accents** | CSS/WAAPI first (`0 KB`!) | `react-bits`, `aceternity-ui`, `magic-ui`, `animate-ui`, `cult-ui`, `motion`, or `gsap` |
| **WebGL / WebGPU / Shaders** | `canvas-ui` (`canvasui.dev`), `openshaders` (`openshaders.com`), `ogl`, `threejs`, `react-three-fiber`, or `pixijs` | Lazy-loaded ONLY on showcase/3D routes |
| **Data Grids & Charts** | `tanstack-table` + `tanstack-virtual` | `recharts` (small SVG) or `apache-echarts` (heavy Canvas) |
| **Overlays & Feedback** | `cmdk`, `sonner`, `vaul` | — |
| **Icons** | `tabler-icons` OR `lucide` (never mix 3 icon sets!) | `awesome-shadcn-ui` (curated discovery directory) |

---

## 2. Spotlight: Creative & GPU Libraries (Speed · Power · Space Rules)

### **shadcn/ui** (`ui.shadcn.com`)
- **Best for:** Owned, customizable UI backbone for SaaS, ERP, dashboards, admin tools.
- **Optimization Gate:** Always keep semantic OKLCH tokens; never pull giant unused blocks into shell barrels.

### **React Bits** (`reactbits.dev`)
- **Best for:** Expressive text animations, interactive backgrounds, micro-effects (TS/JS + Tailwind/CSS variants).
- **Optimization Gate:** Limit to **1–2 signature focal accents per page**. Remove idle `rAF` loops, enforce `prefers-reduced-motion`, and exclude decorative animated cards from high-density tables or forms.

### **Aceternity UI** (`ui.aceternity.com`)
- **Best for:** High-impact landing heroes, Bento grids, scroll storytelling.
- **Optimization Gate:** High `weightRisk` (often pulls Motion + heavy blur/beam layers). Lazy-load below the fold, verify mobile INP/TBT, and avoid layering multiple heavy effects inside one viewport.

### **Canvas UI** (`canvasui.dev`)
- **Best for:** Framework-agnostic creative **WebGL (GLSL)** + **WebGPU (WGSL/`vgpu`)** components and HTML-in-canvas liquid/glass/particle/3D GLB effects delivered via copy-paste shadcn-compatible registry.
- **Optimization Gate:**
  - Treat as **lazy-loaded progressive enhancement** — confirm graceful plain-HTML/CSS fallback on browsers without experimental HTML-in-canvas or WebGPU support.
  - Enforce `DPR ≤ 2` (`≤ 1.5` mobile), pause when offscreen/hidden, cap to **1 active canvas per viewport**, and verify GPU resource disposal on route unmount.

### **OpenShaders** (`openshaders.com`)
- **Best for:** Open-source WebGL/WebGPU procedural shaders and live shader experiments installed via CLI registry into your repo.
- **Optimization Gate:**
  - Never use loud moving shaders directly behind dense body copy (kills contrast & readability!).
  - Provide a **static CSS gradient fallback** when `prefers-reduced-motion: reduce` is active or GPU adapter fails.
  - Pause shader time uniforms immediately on `document.hidden === true`.

### **Awesome shadcn/ui** (`github.com/birobirobiro/awesome-shadcn-ui`)
- **Best for:** Curated discovery directory of community registries, extensions, and specialized blocks.
- **Optimization Gate:** **Discovery ≠ Approval.** Audit every community component for license, bundle size, keyboard a11y, XSS safety, and token purity before adopting.

---

## 3. Run the Stack Recommender CLI

```bash
# Get curated libraries + theme + Speed/Power/Space budgets for your app type
node ./scripts/recommend-stack.mjs --type saas --framework react --theme clinical-teal
node ./scripts/recommend-stack.mjs --type landing --framework react --theme slate-violet
node ./scripts/recommend-stack.mjs --type 3d --framework react --theme arctic-cyan
node ./scripts/recommend-stack.mjs --type shader --framework vanilla --theme arctic-cyan
node ./scripts/recommend-stack.mjs --type erp --framework inertia --theme clinical-teal
node ./scripts/recommend-stack.mjs --type dashboard --framework nextjs --theme amber-obsidian

# List everything (including libraries you added manually!)
node ./scripts/recommend-stack.mjs --list-libraries
node ./scripts/recommend-stack.mjs --list-themes
```

---

## 4. How to Manually Add Your Own Libraries (10 Seconds)

1. Open [`registries/ui-libraries.json`](../registries/ui-libraries.json).
2. Copy [`templates/custom-library.template.json`](../templates/custom-library.template.json) and append it to `libraries`.
3. Set `"custom": true` (makes your personal additions easy to spot and track!).
4. Run `npm run validate` to verify schema, unique `id`, valid `https://` URL, and allowed category/risk enums.
5. Your new library immediately appears in `--list-libraries` and `--type` recommendations!
