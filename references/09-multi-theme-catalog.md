# 09 — Multi-Theme OKLCH Catalog & Contrast Guarantee

> **Source of Truth:** [`registries/themes.json`](../registries/themes.json) — **8 built-in light + dark OKLCH themes**, every single one mathematically verified by `npm run validate` via pure OKLCH → linear sRGB → **WCAG 2.1 contrast calculation**!

---

## 1. Included Themes

| ID | Name | Mood & Best Fit | Radius |
| :--- | :--- | :--- | :---: |
| `clinical-teal` | **Clinical Teal** | High-trust precision for ERP, healthcare, SaaS, control planes | `0.625rem` |
| `cobalt-sapphire` | **Cobalt Sapphire** | Institutional clarity for fintech, banking, B2B dashboards | `0.5rem` |
| `emerald-sage` | **Emerald Sage** | Balanced operational calm for commerce, logistics, analytics | `0.625rem` |
| `slate-violet` | **Slate Violet** | Technical focus for AI tools, dev workspaces, product launches | `0.5rem` |
| `terracotta-indigo` | **Terracotta & Indigo** | Warm editorial craft for consumer brands, Indic vernacular apps | `0.75rem` |
| `amber-obsidian` | **Amber Obsidian** | High-signal instrument palette for trading, observability, ops | `0.375rem` |
| `monochrome-zinc` | **Monochrome Zinc** | Swiss ultra-restraint for documentation and content-first apps | `0.5rem` |
| `arctic-cyan` | **Arctic Cyan** | Crisp canvas frame for WebGL, WebGPU, shaders, 3D showcases | `0.625rem` |

---

## 2. Print Ready-to-Paste CSS Variables for Any Theme

```bash
node ./scripts/recommend-stack.mjs --type saas --theme cobalt-sapphire --emit-css
```

Drop the generated `:root` / `.dark` block directly into your global stylesheet (`app.css` / `globals.css`) and pair with `[data-color-theme='<id>']` if your app lets users switch themes live!

---

## 3. Automated WCAG AA Contrast Gate (No Eyeballing!)

Running `npm run validate` converts every theme's `oklch(L C H)` values to linear sRGB and verifies:
- `foreground` vs `background` **`≥ 4.5:1`** (light & dark)
- `primaryForeground` vs `primary` **`≥ 4.5:1`** (light & dark)
- `mutedForeground` vs `background` **`≥ 4.5:1`** (light & dark)
- `accentForeground` vs `accent` **`≥ 4.5:1`** (light & dark)

If any custom theme you add fails contrast, validation **fails with the exact failing ratio** so unreadable themes never reach production!

---

## 4. Add Your Own Theme Manually

1. Open [`registries/themes.json`](../registries/themes.json).
2. Copy [`templates/custom-theme.template.json`](../templates/custom-theme.template.json) into `themes`.
3. Replace the `oklch(L C H)` tokens for `light` and `dark`.
4. Run `npm run validate` to prove every pair clears WCAG AA!
