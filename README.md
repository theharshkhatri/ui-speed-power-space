# `ui-speed-power-space`

> **Zero-dependency, open-source UI/UX engineering skill & diagnostic toolkit** for AI-assisted and team-led software delivery — built around three measurable engineering pillars: **SPEED · POWER · SPACE**.

Works with **Antigravity**, **Claude Code**, **Cursor**, **Codex**, **Gemini CLI**, and any `AGENTS.md`-compatible coding agent across **React, Next.js, Inertia, Vue, Svelte, Astro, Vite, Laravel, and vanilla web apps**.

---

## Why This Exists (Engineering Rigor for AI-Assisted Development)

Rapid code generation accelerates output, but without explicit architectural constraints and profiling gates it routinely introduces:
- Unsplit multi-hundred-KB bundles & wildcard icon imports
- Leaked WebGL/WebGPU buffers that degrade frame times and battery life
- Off-token colors that fail WCAG AA contrast verification
- Missing loading, empty, error, overflow, and optimistic recovery states
- Misconfigured CSP headers and unverified completion claims

**`ui-speed-power-space` establishes enforceable standards** through a **10-Stage Evidence-Gated Engineering Pipeline**, **analysis-based root-cause diagnostics**, an extensible **UI / WebGL / WebGPU library registry**, **mathematically contrast-verified OKLCH themes**, **6 scalable folder-structure blueprints**, and **zero-dependency Node.js CLI auditors**.

---

## The Three Top Pillars

| Pillar | Protects | Target Budgets |
| :--- | :--- | :--- |
| **SPEED** | Latency, bundles, network, parse/compile | `LCP ≤ 2.5s` · `INP ≤ 200ms` · `TBT ≤ 50ms` · `CLS 0` · Shell JS `≤ 170 KB` gz · Chunk `≤ 450 KB` raw |
| **POWER** | Battery, thermals, CPU/GPU, WebGL/WebGPU | `60/120fps` · Composite-only motion · `DPR ≤ 2` · Idle/offscreen `rAF` pause · `low-power` GPU default |
| **SPACE** | RAM, VRAM, DOM count, density, viewports | `< 1,500` DOM nodes · Virtualize `> 100` rows · 100% GPU/observer disposal · `40px`/`32px` density · `≥ 44px` touch |

---

## Quick Install Into Any Project

Clone this repository once, then install the skill into **any** project with the built-in zero-dependency installer:

```bash
git clone https://github.com/<your-username>/ui-speed-power-space.git
cd ui-speed-power-space

# Install into a project's .agents/skills/ (Antigravity / universal)
node ./scripts/install-skill.mjs --target /path/to/your-project --agent agents

# Or Claude Code (.claude/skills/) or Cursor (.cursor/skills/)
node ./scripts/install-skill.mjs --target /path/to/your-project --agent claude
node ./scripts/install-skill.mjs --target /path/to/your-project --agent cursor
```

Then paste the 6-line snippet from [`templates/AGENTS.snippet.md`](templates/AGENTS.snippet.md) into that project's `AGENTS.md` / `CLAUDE.md`.

---

## Built-In Zero-Dependency CLI Tools (Node.js 18+)

### 1. Audit Any Project (`Speed · Power · Space · WebGL/WebGPU · Security`)
```bash
node ./scripts/audit-ui-budget.mjs --root /path/to/your-project
node ./scripts/audit-ui-budget.mjs --root /path/to/your-project --strict  # Fail CI on warnings
```

### 2. Recommend a Cohesive Stack + Emit OKLCH Theme CSS
```bash
node ./scripts/recommend-stack.mjs --type saas --framework react --theme clinical-teal
node ./scripts/recommend-stack.mjs --type 3d --framework react --theme arctic-cyan --emit-css
node ./scripts/recommend-stack.mjs --type erp --framework inertia --theme cobalt-sapphire
node ./scripts/recommend-stack.mjs --type landing --framework nextjs --theme slate-violet
node ./scripts/recommend-stack.mjs --type shader --framework vanilla --theme arctic-cyan
```

### 3. List or Validate Extensible Registries (Includes Real OKLCH → WCAG Math!)
```bash
npm run list:libraries
npm run list:themes
npm run list:architectures
npm run validate
```

---

## Curated & Extensible UI / WebGL / WebGPU Library Registry

Tracked in [`registries/ui-libraries.json`](registries/ui-libraries.json) — **32 pre-loaded libraries** across 7 categories, including:

- **Headless Primitives:** Radix UI, Base UI, React Aria, Bits UI (Svelte), Reka UI (Vue)
- **Owned Copy-Paste UI:** shadcn/ui, coss / Origin UI, Kibo UI, daisyUI
- **Creative & Motion:** React Bits (`reactbits.dev`), Aceternity UI (`ui.aceternity.com`), Magic UI, Animate UI, Cult UI, Motion, GSAP
- **WebGL / WebGPU / Shaders:** **[Canvas UI](https://canvasui.dev/)**, **[OpenShaders](https://openshaders.com/)**, Three.js, React Three Fiber, OGL, PixiJS
- **Data & Tables:** TanStack Table, TanStack Virtual, Apache ECharts, Recharts
- **Overlays & Controls:** cmdk, Sonner, Vaul
- **Icons & Discovery:** Tabler Icons, Lucide Icons, Awesome shadcn/ui

> **Add your own libraries manually in 10 seconds:** copy [`templates/custom-library.template.json`](templates/custom-library.template.json) into [`registries/ui-libraries.json`](registries/ui-libraries.json) and run `npm run validate`!

---

## Multi-Theme OKLCH Catalog (Mathematically Contrast-Verified)

8 light + dark OKLCH themes live in [`registries/themes.json`](registries/themes.json):
`clinical-teal` · `cobalt-sapphire` · `emerald-sage` · `slate-violet` · `terracotta-indigo` · `amber-obsidian` · `monochrome-zinc` · `arctic-cyan`

Every single theme is **mathematically checked** by `npm run validate` using pure OKLCH → linear sRGB → WCAG 2.1 relative luminance math (must pass `≥ 4.5:1` on `foreground/background`, `primaryForeground/primary`, `mutedForeground/background`, and `accentForeground/accent` in **both** light and dark!).

---

## Repository Structure

```text
ui-speed-power-space/
├── SKILL.md                           # Portable Agent Skill entrypoint & 10-stage router
├── README.md                          # Open-source documentation
├── CONTRIBUTING.md                    # Manual guide for adding libraries & themes
├── CHANGELOG.md                       # Release history
├── LICENSE                            # MIT License
├── package.json                       # Zero runtime dependencies
├── .github/workflows/validate.yml     # Automated CI (schema, WCAG math, links, CLI tests)
├── registries/
│   ├── ui-libraries.json              # Extensible UI/Motion/WebGL/WebGPU library registry
│   ├── themes.json                    # Extensible OKLCH light+dark theme catalog
│   └── architectures.json             # 6 project-context scalable folder blueprints
├── references/
│   ├── 01-consistency-and-tokens.md
│   ├── 02-architecture-and-6-states.md
│   ├── 03-speed-bundles-and-cwv.md
│   ├── 04-webgl-webgpu-and-motion.md
│   ├── 05-security-a11y-and-verify.md
│   ├── 06-power-and-space-ergonomics.md
│   ├── 07-engineering-execution-pipeline.md   # Closed-loop optimization, diagnostics & 0-100 scorecard
│   ├── 08-ui-library-ecosystem.md             # Library selection & cohesive composition guide
│   ├── 09-multi-theme-catalog.md      # Multi-theme switching & WCAG verification guide
│   ├── 10-scalable-architecture-and-folders.md  # Context-driven trees, DAG law & growth stages
│   └── 11-testing-observability-and-ci.md       # Testing pyramid, RUM & CI gate playbook
├── templates/
│   ├── AGENTS.snippet.md              # Drop-in pointer for any project's AGENTS.md
│   ├── ci-ui-gate.yml                 # Drop-in GitHub Actions UI gate workflow
│   ├── custom-library.template.json   # Copy-paste custom library entry
│   └── custom-theme.template.json     # Copy-paste custom OKLCH theme entry
└── scripts/
    ├── audit-ui-budget.mjs            # Static + bundle + WebGL/WebGPU + security auditor
    ├── validate-registries.mjs        # Schema + link + OKLCH->WCAG AA math validator
    ├── recommend-stack.mjs            # Stack + theme + CSS emitter CLI
    └── install-skill.mjs              # One-command installer into any target project
```

---

## Publishing to GitHub

```bash
git init
git add .
git commit -m "feat: initial release of ui-speed-power-space skill & open-source toolkit"
git branch -M main
git remote add origin https://github.com/<your-username>/ui-speed-power-space.git
git push -u origin main
```

---

## License

MIT — fork it, extend `registries/`, and ship faster, leaner, quantitatively verified interfaces.
