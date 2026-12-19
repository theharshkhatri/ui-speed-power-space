# 05 — Security, Accessibility (WCAG 2.2) & Verification Gate

> **Goal:** Ship zero XSS/CSP/upload bugs, achieve **Accessibility 100**, survive worst-case real-world data without breaking layout, and prove everything in a **real browser**.

---

## 1. Frontend Security Checklist (Zero Shortcuts)

### Content Security Policy (CSP) — Prod AND Local Dev Parity
- **Production:** Emit strict per-request **nonce-based CSP** from the server (`script-src 'self' 'nonce-{rand}'`, `object-src 'none'`, `base-uri 'self'`, `form-action 'self'`, `frame-ancestors 'none'`, `upgrade-insecure-requests`). Attach the nonce to every inline `<script>` / `<style>` in the root template (e.g., FOUC theme snippet). Use `Content-Security-Policy-Report-Only` when staging risky third-party integrations, then enforce.
- **API / JSON Routes:** `default-src 'none'; frame-ancestors 'none'; base-uri 'none'; form-action 'none'`.
- **Local Dev HMR Trap (Avoid Broken Unstyled Pages!):** When allowing a local bundler dev server (e.g. Vite `http://127.0.0.1:5173` when `local` env + `hot` file exists), allow that exact origin in **ALL** asset directives:
  - `script-src` (`http`), `style-src` (`http`), `font-src` (`http`), `img-src` (`http`), **and** `connect-src` (`http` + `ws`/`wss`).
  - Gate strictly to **local dev + hot file** — never leak localhost/ws into staging or production!
- **Companion Headers:** `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, `Referrer-Policy: strict-origin-when-cross-origin`, `Permissions-Policy` locked to minimum needed features, `Strict-Transport-Security` on prod HTTPS.

### XSS, URL & Storage Safety
- Never pass untrusted strings to `dangerouslySetInnerHTML`, `v-html`, `{@html}`, `innerHTML`, `eval()`, or `new Function()`. Sanitize rigorously if rich HTML is unavoidable (e.g. DOMPurify with strict allowlist).
- Validate user-supplied URLs before binding to `<a href>` / `<img src>` — allow only `https:`, `http:`, `mailto:`, `tel:`, or verified relative paths (block `javascript:`, `vbscript:`, unsafe `data:text/html`).
- Always add `rel="noopener noreferrer"` on `target="_blank"` links.
- **Never store secrets, session tokens, or sensitive PII in `localStorage` / `sessionStorage`** (readable by any XSS). Prefer `HttpOnly; Secure; SameSite=Lax` cookies; store only harmless UI preferences (theme, sidebar open/collapsed).

### Secure Uploads & Media Preview
- Client-side compression (WebP/AVIF + resize + EXIF strip) improves UX and speed — **but ALWAYS enforce server-side magic-byte MIME validation, size limits, active SVG script rejection, randomized UUID filenames, and private bucket storage + short-lived signed URLs!**
- Always call `URL.revokeObjectURL(previewUrl)` on cleanup to prevent memory leaks.

### Multi-Tenant / Cache-Leak Safety
- Never enable public CDN caching on HTML/JSON responses that contain user, session, role, or tenant props (`Cache-Control: no-store, private` + proper `Vary`).
- Never expose secrets or private tokens in `VITE_*` / `NEXT_PUBLIC_*` client env vars.

---

## 2. Accessibility (WCAG 2.2 AA — Lighthouse 100 Discipline)

1. **Semantic Landmarks & Headings:** One `<main>` per page, `<header>`, `<nav>`, `<footer>`, strict heading hierarchy (`h1` → `h2` → `h3`, never skip levels for visual size).
2. **Buttons, Links & Accessible Names:**
   - `<button type="button">` for actions (always explicit `type` inside forms!); `<a href>` for navigation. Never clickable `<div onClick>`.
   - Every icon-only button or icon-only `<SelectTrigger>` MUST have a clear `aria-label`.
   - **Avoid `label-content-name-mismatch`:** On buttons with visible text (like `Prev` / `Next`), append `<span className="sr-only"> page</span>` instead of a conflicting `aria-label`.
   - Never put `aria-label` on a plain `<div>` without a valid semantic role (e.g. meters use `role="progressbar"` + `aria-valuenow` / `aria-valuemin` / `aria-valuemax`).
3. **Contrast & Color Independence:**
   - `≥ 4.5:1` for normal text (`< 18px` / `< 14px` bold), `≥ 3:1` for large text, icons, borders, and focus indicators — verified across **both light AND dark themes** (including muted captions, badges, and `<kbd>` shortcut chips!).
   - Never encode status by color alone (pair with text label, icon, or shape).
4. **Focus & Keyboard Parity:**
   - Visible `:focus-visible` ring on every interactive control (`outline-offset: 2px`).
   - Trap focus inside modals/sheets, close on `Escape`, and **restore focus to the trigger element** on close!
   - Never use positive `tabIndex > 0`.
   - Provide a skip link (`Skip to main content`) on complex multi-column shells.
5. **Zoom, Reflow & Motion:**
   - Fully usable at **200% browser zoom** and **`320px` CSS width** without clipped text or two-axis scrolling (except intentional data tables/code blocks).
   - `prefers-reduced-motion` respected globally.
6. **Live Announcements:** Announce async save/error/toast outcomes via `aria-live="polite"` (or `assertive` for critical errors) without stealing keyboard focus.

---

## 3. Worst-Case UI Stress Test (Before Calling Any UI "Done")

Test every screen mentally AND interactively with hostile inputs:
- **Strings:** 1-letter name (`A`), 120-character unbreakable email/token/URL (`overflow-wrap: anywhere` / `truncate`), missing/null optional fields, special chars (`<script>`, `&`, quotes).
- **Numbers:** `0`, `-1`, `999,999,999.99`, very long currency values (`tabular-nums`, no card wrap breakage).
- **Lists:** `0` rows (empty), `1` row (no awkward orphan grid), `1,000+` rows (pagination/virtualization).
- **Scripts & Media:** RTL text (Arabic/Hebrew), tall Indic scripts (Devanagari/Tamil/Gujarati), emoji, portrait/ultrawide/missing broken images (`alt` + graceful fallback).
- **Network:** Offline, slow 3G, 401 session expiry, 403 forbidden, 422 field errors, 429 rate limit (`Retry-After`), 500 server error.

---

## 4. Final Real-Browser Verification Gate

1. **Automated checks:** Formatter → Linter (`deny warnings`) → Strict TypeScript (`tsc --noEmit`) → Unit/Integration tests → Production build (`0` chunk warnings) → `node <skill>/scripts/audit-ui-budget.mjs`.
2. **E2E critical paths:** Smoke-test auth, primary CRUD/action, destructive confirm, error recovery, and keyboard navigation (Playwright / Cypress / framework browser test).
3. **Live browser inspection across viewports:**
   - `1440×900` (desktop), `1024×768` (laptop/tablet landscape), `720×800` (split screen), `390×844` (mobile) — light AND dark mode!
   - Confirm **0 console errors**, **0 CSP violations**, **0 failed network requests (`4xx`/`5xx`/blocked)**, **proper font loading**, **no giant unstyled SVGs**, **no clipped popovers**, **no unintended horizontal overflow**.
4. **Evidence rule:** Always state **exact checks executed, exact results, screenshots inspected, skipped checks, and remaining risks**. Never claim verification you did not run.
