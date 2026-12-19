# Contributing to `ui-speed-power-space`

Welcome! This repository is designed so anyone can add a **UI library**, **WebGL/WebGPU shader kit**, **OKLCH theme**, or **framework recipe** in under 60 seconds — and CI mathematically verifies every entry (schema, HTTPS URLs, unique IDs, internal links, and **real WCAG AA contrast math computed directly from OKLCH tokens**).

---

## 1. Add a UI / WebGL / WebGPU Library Manually

1. Open [`registries/ui-libraries.json`](registries/ui-libraries.json).
2. Copy the snippet from [`templates/custom-library.template.json`](templates/custom-library.template.json) into the `libraries` array.
3. Fill in:
   - `id` (unique lowercase kebab-case)
   - `name` & `url` (must be `https://`)
   - `category`: one of `headless-primitives`, `copy-paste-ui`, `creative-motion`, `webgl-webgpu-shaders`, `data-and-tables`, `overlays-and-controls`, `icons-and-discovery`
   - `frameworks`, `styling`, `gpuEngine` (`none`, `css`, `canvas2d`, `webgl2`, `webgpu`, `webgl2+webgpu`)
   - `weightRisk` (`low`, `medium`, `high`), `a11yLevel`, `bestFor`, `avoidFor`, `perfNotes`, `installStyle`, `license`, `custom` (`true` for personal additions)
4. Run validation:
   ```bash
   npm run validate
   ```

---

## 2. Add a Theme (OKLCH Light + Dark)

1. Open [`registries/themes.json`](registries/themes.json).
2. Copy [`templates/custom-theme.template.json`](templates/custom-theme.template.json) into the `themes` array.
3. Supply valid `oklch(L C H)` values for both `light` and `dark` token maps.
4. Run `npm run validate` — our validator converts OKLCH → sRGB → relative luminance and **blocks any theme failing WCAG AA contrast**:
   - `foreground` on `background` `≥ 4.5:1`
   - `primaryForeground` on `primary` `≥ 4.5:1`
   - `mutedForeground` on `background` `≥ 4.5:1`

---

## 3. Rules for Pull Requests

- Keep **zero runtime dependencies** in `package.json` (plain Node.js 18+ only).
- Never advertise unverified performance claims or dead URLs.
- Preserve the three pillars: **Speed · Power · Space**.
- All scripts must pass `node --check` and `npm run validate`.
