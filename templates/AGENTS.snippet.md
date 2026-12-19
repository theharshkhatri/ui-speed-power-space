## UI/UX Execution Standard (Speed · Power · Space)

Before creating, redesigning, optimizing, or auditing any UI, design system, theme, motion, or WebGL/WebGPU scene, read `.agents/skills/ui-speed-power-space/SKILL.md` and the relevant files in `references/` and `registries/`.

- Detect this project's real stack and tokens first — never introduce competing state/styling boilerplate.
- Follow the 10-Stage Evidence-Gated Engineering Pipeline (`references/07-engineering-execution-pipeline.md`), 6-state matrix, WCAG 2.2 AA contrast, nonce CSP parity (prod + dev HMR), analysis-based optimization, and WebGL/WebGPU disposal/DPR/pause budgets.
- Run `node .agents/skills/ui-speed-power-space/scripts/audit-ui-budget.mjs` alongside lint, typecheck, production build, and real-browser verification (0 console/CSP/network errors) before marking UI work done.
