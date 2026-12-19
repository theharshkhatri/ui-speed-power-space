# 03 — SPEED Pillar: Bundles, Assets, Network & Core Web Vitals

> **Goal:** Sub-second perceived load, zero layout shift, minimal JS parse/compile cost, and Lighthouse **95–100** on **both desktop and mobile** against a **production build**.

---

## 1. Core Web Vitals & Performance Budgets

| Metric | Target | Hard Ceiling | Primary Lever |
| :--- | :---: | :---: | :--- |
| **LCP** (Largest Contentful Paint) | `≤ 1.5s` | `≤ 2.5s` | Inline critical theme CSS, `fetchpriority="high"` on LCP image, preload fonts, zero client waterfall |
| **INP** (Interaction to Next Paint) | `≤ 100ms` | `≤ 200ms` | Small JS chunks, React Compiler / avoid unnecessary renders, virtualization, Web Workers for heavy compute |
| **TBT** (Total Blocking Time) | `≤ 50ms` | `≤ 150ms` | Route + modal code-splitting, icon tree-shaking, kill unused libraries & sync third-party scripts |
| **CLS** (Cumulative Layout Shift) | `0` | `≤ 0.05` | Explicit `width`/`height` or `aspect-ratio` on all media/skeletons/iframes, font fallback metrics, reserved slot height for banners/toasts |
| **Initial JS** (app shell, gzip) | `≤ 120 KB` | `≤ 170 KB` | Manual vendor chunking, leaf imports, lazy secondary routes |
| **Single Chunk** (raw) | `≤ 250 KB` | `≤ 450 KB` | Split charts, editors, PDF/XLSX generators, maps, 3D engines |
| **Initial CSS** (gzip) | `≤ 20 KB` | `≤ 35 KB` | Tailwind v4 purge / CSS code splitting; zero unused UI frameworks |

---

## 2. Code Splitting, Chunking & Dependency Hygiene

1. **Lazy Routes Always:** Use `import.meta.glob('./pages/**/*.tsx')` (Inertia/Vite), App Router automatic splits (Next.js), or `React.lazy` / dynamic `import()` on every route.
2. **Lazy Heavy Widgets:** Command palettes (`Ctrl+K`), onboarding wizards, detail sheets, rich-text editors, charting libs, PDF exporters, CSV/XLSX parsers, and **all WebGL/WebGPU scenes** MUST load on demand.
   - **SSR Guard:** When SSR is enabled (`renderToString`), gate lazy client-only overlays on a mounted flag so SSR never aborts on unresolved `<Suspense>` boundaries or causes hydration mismatches.
3. **Smart Vendor Splitting (Vite / Rolldown / Rollup):** Separate long-lived framework chunks (`vendor-react`, `vendor-router/inertia`, `vendor-icons`, `vendor-3d`) so deploying a small page change preserves 90%+ of browser cache.
4. **Icon Tree-Shaking (Huge Silent Killer!):**
   - **Never** write `import * as Icons from 'icon-lib'`.
   - Prefer direct per-icon imports (`import IconSearch from '@tabler/icons-react/icons/IconSearch'`) OR a tiny Vite `pre`-transform plugin that rewrites named barrel imports to direct icon files at build time.
   - Exclude massive icon barrels from `optimizeDeps.include` when using direct transforms so dev cold-starts stay fast.
5. **Audit Bundle Before Adding Any Package:** Check gzipped size and tree-shakeability (avoid `moment.js`, full `lodash`, heavy animation kits for simple CSS transitions). Use `date-fns` / `Intl.DateTimeFormat`, native `fetch`, CSS transitions.
6. **React 19+ / Modern Rendering Speed:** Enable React Compiler where supported; otherwise keep state colocated near the leaf that changes (never lift keystroke state to page root!). Avoid `useEffect` chains for derived values — compute inline during render.
7. **Offscreen Rendering & Virtualization:**
   - Apply CSS `content-visibility: auto; contain-intrinsic-size: auto 320px;` **only** to below-the-fold heavy lists/timelines/sections (never above the fold!).
   - Virtualize any list/table/grid rendering `> 100` visible rows (e.g. `@tanstack/react-virtual` or fixed-height windowing) so DOM node count stays `< 1,500`.

---

## 3. Fonts, Images, Media & Priority Hints

### Fonts
- Ship **`.woff2` ONLY** (drop legacy `.woff` duplicates — saves 50%+ font bytes on modern browsers).
- Preload **at most 2–3 critical above-the-fold weights** (e.g., 400, 500, 600).
- Use `font-display: swap` + metric-matched fallback stack (`size-adjust` / `ascent-override`) so text stays readable immediately with zero CLS jump.
- Self-host fonts (faster, zero third-party DNS/TLS/privacy leaks, simpler CSP!).

### Images & Video
- Convert raster uploads & assets to **WebP or AVIF** (responsive `srcset` + `sizes`). Target `< 150 KB` hero images, `< 40 KB` thumbnails/avatars.
- Always set explicit **`width` and `height`** (or `aspect-[w/h]`) on every `<img>` and `<video>`.
- **Above-the-fold LCP image:** `fetchpriority="high" decoding="sync" loading="eager"` (preload in `<head>` if CSS background/dynamic). **Max 1–2 elements** get `fetchpriority="high"`!
- **Below-the-fold images:** `loading="lazy" decoding="async"`.
- **Video:** Never auto-load multi-MB hero videos on slow/data-saver connections; use compressed WebM/MP4 + `poster` + `preload="none"` or `"metadata"`. Respect `navigator.connection?.saveData`.
- **SVGs:** Minify with SVGO; inline only small icons (`< 2 KB`); serve large complex vectors as cached `<img>` files.

---

## 4. Compression, Caching & Network Strategy

1. **Build & Edge Compression:** Enable **Brotli (`br`, quality 5–11 pre-compressed or edge)** + **Gzip** fallback for `.js`, `.css`, `.html`, `.svg`, `.json`, `.wasm`, `.glb`.
2. **Cache-Control Matrix (Zero Tenant Data Leaks!):**
   | Asset Type | Header |
   | :--- | :--- |
   | Content-hashed static assets (`/build/assets/*`, `/_next/static/*`) | `Cache-Control: public, max-age=31536000, immutable` |
   | Unhashed public icons/manifest | `Cache-Control: public, max-age=86400, stale-while-revalidate=604800` |
   | Authenticated HTML / SSR / Inertia / API JSON | `Cache-Control: no-store, no-cache, must-revalidate, private` + `Vary: Cookie, Authorization, Accept-Encoding` |
   | Truly static anonymous marketing page (zero session/auth props!) | `Cache-Control: public, max-age=300, s-maxage=600` |
3. **Intent Prefetching:** Prefetch next likely route on hover/focus (`prefetch` / `Link` intent) without blasting all routes on load.
4. **Abort & Deduplicate:** Pass `AbortController.signal` to async searches/typeaheads (`debounce ~150–250ms`), deduplicate identical concurrent requests, cancel stale responses on input change.

---

## 5. Accurate Lighthouse & Profiling Discipline

- **ALWAYS benchmark a production build** (`npm run build` / `build:ssr`) with dev servers and hot-reload files (`public/hot`) **removed**. Dev-server benchmarks produce invalid, inflated latency and bundle measurements.
- **On Windows**, target `http://127.0.0.1:<port>` instead of `localhost` to avoid IPv6 DNS stalls.
- Test with **network/CPU throttling** (Mobile 4× CPU slowdown + Slow 4G) as well as Desktop (`1440×900`).
- Target scores: **Performance ≥ 95**, **Accessibility 100**, **Best Practices 100**, **SEO 100**.
- Read the actual bundle breakdown and fix the **single biggest byte/blocking offender first** before micro-tweaking.
