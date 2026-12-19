# 01 — Consistency, Design Tokens & Visual System

> **Goal:** Every screen looks like it was built by the same senior product designer — across light mode, dark mode, multiple brand themes, print stylesheets, and high-contrast modes — with zero token drift or hardcoded styles.

---

## 1. Semantic Token Architecture (Single Source of Truth)

Define **primitive → semantic** tokens in one global stylesheet (e.g. `app.css` / `tokens.css` / Tailwind v4 `@theme`). **Feature components consume semantic tokens ONLY.**

### Prefer Perceptually Uniform Color (`OKLCH`)
Use `oklch(L C H)` over raw hex/HSL because equal lightness shifts keep contrast predictable across brand themes (teal, blue, emerald, violet, amber, slate).

| Token Group | Required Semantic Tokens | Usage Rule |
| :--- | :--- | :--- |
| **Surfaces** | `--background`, `--foreground`, `--card`, `--card-foreground`, `--popover`, `--popover-foreground`, `--muted`, `--muted-foreground` | Never hardcode `#fff`, `#000`, `bg-white`, `text-gray-500` in themed UI. |
| **Brand / Primary** | `--primary`, `--primary-foreground`, `--accent`, `--accent-foreground`, `--ring` | Switching `[data-color-theme='...']` re-themes every neutral accent, ring, focus outline, and active nav state automatically. |
| **Semantic Status** | `--success`, `--warning`, `--destructive`, `--info` (each with `-foreground` and `-subtle`) | Reserve strictly for genuine state signals (dots, badges, alerts) — never decorative chrome. |
| **Structure** | `--border`, `--input`, `--radius` (`sm`/`md`/`lg`/`xl` derived via `calc()`) | Single hairline border system; nested corner radius obeys `innerRadius = max(0, outerRadius - padding)`. |
| **Shell / Charts** | `--sidebar*`, `--chart-1` .. `--chart-5` | Consistent contrast between sidebar, main canvas, and data visualization series. |
| **Motion Curves** | `--ease-out-ui: cubic-bezier(0.23, 1, 0.32, 1)`, `--ease-in-out-ui: cubic-bezier(0.77, 0, 0.175, 1)`, `--ease-drawer: cubic-bezier(0.32, 0.72, 0, 1)` | One shared easing vocabulary across the whole product. |

### Zero Theme Flash (FOUC) on First Paint
Apply initial dark/light preference synchronously inside `<head>` with a small inline script (and **attach the CSP nonce!**) plus minimal inline `html` / `html.dark` background rules matching `--background`.

### High-Contrast & Print Parity
- Honor `@media (forced-colors: active)` and never communicate status by color alone (always pair color with icon, label, or shape).
- When the app prints receipts/invoices/reports, define a dedicated `@media print` sheet forcing crisp white background, dark ink, hidden chrome/nav, and exact page breaks (`break-inside: avoid`).

---

## 2. Typography Scale & Numeric Precision

1. **Limit font families to 2 max:** 1 crisp UI sans + 1 monospace for code/IDs/financial columns.
2. **Tabular Numbers (`font-variant-numeric: tabular-nums`):** MANDATORY on **every** currency amount, price, count, percentage, KPI counter, timer, SKU/ID, phone number, batch code, and date column so live updates never cause horizontal jitter (CLS).
3. **Optical Rhythm:**
   - Tighter tracking (`-0.015em` to `-0.025em`) on display headings (`≥ 24px`).
   - Neutral tracking (`0`) on body (`14px`–`16px`, line-height `1.5`, measure `60`–`72ch` for prose).
   - Multi-script / Indic / CJK headroom: never clip descenders/matras with tight `leading-none` or fixed `height` on text buttons or badges (`min-h` + vertical padding instead).
4. **Input Font Floor on Mobile:** Keep `<input>`, `<select>`, `<textarea>` at **`≥ 16px`** on touch viewports (`< 768px`) to prevent iOS Safari auto-zoom.

---

## 3. Spacing, Alignment & Control Parity

1. **4px / 8px Spacing Grid:** Keep paddings, gaps, and section rhythm on the scale (`4, 8, 12, 16, 20, 24, 32, 40, 48, 64`).
2. **Same-Row Control Height Parity (Zero Stair-Stepping):**
   - Buttons, `<SelectTrigger />`, search inputs, and segmented controls sitting on the same toolbar row MUST share the **exact same height** (e.g., all `h-9` / `36px` in toolbars, or all `h-8` / `32px` in compact headers).
   - Never mix `size="sm"` (`32px`) beside a default `h-9` (`36px`) control.
3. **Border-Radius & Elevation Scale:**
   - Use 3 subtle elevation tiers only: `flat` (cards with hairline border), `raised` (dropdowns/popovers/toasts with crisp shadow + border), `overlay` (modals/sheets with dimmed scrim).
   - Never stack heavy drop shadows on every nested card.
4. **Centralized Z-Index Scale (Never `z-[9999]`):**
   ```text
   base: 0 · sticky-table-header: 10 · sticky-topbar: 20 · sidebar: 30
   backdrop: 40 · sheet/drawer: 50 · modal/dialog: 60 · popover/tooltip: 70
   toast/notification: 80 · command-palette: 90 · critical-alert: 100
   ```

---

## 4. Token Compliance Checklist

- [ ] Zero raw hex colors (`#xxxxxx`) or arbitrary pixel fonts/spacings in feature/page files.
- [ ] Light mode, dark mode, and all brand theme variants maintain `≥ 4.5:1` text contrast and `≥ 3:1` UI component/focus contrast.
- [ ] All numerical columns, KPI values, timers, and codes use `tabular-nums`.
- [ ] Same-row toolbar controls share exact height and border/radius family.
- [ ] Single shared z-index scale; zero ad-hoc `z-[99999]`.
