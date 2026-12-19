# 02 — Stack-Adaptive Architecture & 6-State Craft Gate

> **Goal:** Build repeatable, modular features in hours instead of days — respecting the host project's real architecture, enforcing strict leaf imports, and guaranteeing zero missing UI states.

---

## 1. Adapt to the Host Stack (Don't Impose Wrong Boilerplate)

| Host Stack | Preferred State & Transport | Preferred Styling | Preferred Structure |
| :--- | :--- | :--- | :--- |
| **Laravel + Inertia v3 + React** | Server props, `useForm`/`useHttp`, deferred props, optimistic updates, Wayfinder typed routes (no Axios!) | Tailwind v4 + semantic OKLCH tokens | `components/ui/` → `components/shared/` → `features/<domain>/` → thin `pages/` |
| **Next.js App Router / RSC** | Server Components + Server Actions / streaming Suspense + minimal client islands | Tailwind v4 / CSS Variables | `components/ui/` → `features/<domain>/` → `app/<route>/page.tsx` |
| **Standalone CSR SPA (Vite / React / Vue / Svelte)** | TanStack Query / SWR / native `fetch` wrapper (one typed HTTP client) + tiny store (Zustand/Pinia) for ephemeral UI only | Tailwind or CSS Modules with tokens | `components/ui/` → `components/shared/` → `features/<domain>/` → lazy `routes/` |
| **Astro / Static / HTML+JS** | Islands architecture (`client:visible` / `client:idle`), minimal JS | Native CSS + custom properties | `layouts/` → `components/` → `sections/` → `pages/` |

**Never copy:** Redux-Saga into server-driven apps, mandatory `index.ts` barrel re-exports everywhere, manual markdown component registries that drift out of sync, or `atoms/molecules/organisms` folders when vertical feature slices are clearer.

---

## 2. Clean 4-Layer Component Hierarchy

```text
src/ (or resources/js/)
├── types/                  # Strict TS contracts (1:1 with backend DTOs, enums, unions)
├── lib/                    # Pure, framework-free validators, math, formatters, sanitizers
├── hooks/                  # Reusable stateful logic (useDelayedLoading, useDebounce, useHotkeys)
├── components/
│   ├── ui/                 # Accessible headless primitives (Radix/Ark/Base UI + token styling)
│   └── shared/             # Golden App Kit built ONCE (DataTable, KpiStrip, DetailSheet,
│                           #   FormShell, FieldWrapper, ConfirmDialog, DatePicker, Dropzone)
├── features/<domain>/      # Colocated domain slice (NEVER imported by unrelated domains)
│   ├── <domain>-badges.tsx
│   ├── <domain>-table.tsx
│   ├── <domain>-detail-sheet.tsx
│   ├── <domain>-form-or-wizard.tsx
│   └── <domain>-workspace.tsx
└── pages/ (or app/)        # Thin route shell (< 100 lines): meta/SEO, layout, delegates to workspace
```

### Direct Leaf Imports Rule (Critical for Bundle Size!)
- **DO:** `import { KpiStrip } from '@/components/shared/kpi-strip';`
- **DON'T:** `import { KpiStrip } from '@/components/shared';` (a barrel that also exports `DatePicker`, `RichTextEditor`, `Chart`, or `FileDropzone` drags all of them into every shell/page chunk!).
- Enforce **one-way dependencies**: `pages → features → components/shared → components/ui → lib/types`. **Never** page-to-page imports.

---

## 3. Mandatory 6-State Craft Gate (Every Interactive View)

No view is complete until all 6 states exist, look intentional, and are testable:

| # | State | Exact Engineering Standard |
| :---: | :--- | :--- |
| **1** | **Ideal** | Populated real/representative data, clear hierarchy, aligned columns, `tabular-nums`, scannable actions. |
| **2** | **Loading** | Geometry-matched skeletons (zero CLS jump when data arrives!). Use **delayed loading**: wait `~200ms` before showing skeleton; once shown, keep visible `≥ 350ms` to kill flicker on fast responses. |
| **3** | **Empty** | Contextual icon + clear reason (distinguish *"no records yet"* vs *"0 matches for your filters"*!) + 1 primary CTA (e.g. `Create First Item` or `Clear Filters`). |
| **4** | **Error** | Machine-readable diagnostic `code` (if available) + plain-language recovery message + explicit `Retry` CTA. Never swallow errors or leave blank white/black screens. Wrap major sections / canvases in Error Boundaries. |
| **5** | **Partial / Overflow** | Missing optional fields show `—` gracefully (no `undefined`/`null`/`NaN`). Long text truncates cleanly (`truncate` + tooltip/full view in detail sheet). Large lists paginate (`cursor` for logs/ledgers, bounded offset for masters, `per_page ≤ 100`) or virtualize. |
| **6** | **Optimistic / Pending** | Instant UI feedback on safe toggles/saves (`pending` spinner/disabled state preventing double-submit), automatic rollback + clear error toast on server failure, and **undo toast** where safe. |

---

## 4. Forms, Validation, Destructive Safety & Microcopy

1. **Concrete Verbs Only:** Label buttons `Approve Invoice`, `Provision Workspace`, `Revoke Device Key`, `Delete Draft` — never vague `Submit`, `OK`, or `Yes`.
2. **Inline Field Errors:** Tie every input to its label (`htmlFor`/`id`), description, and error message (`aria-invalid` + `aria-describedby`). Preserve user input on failed submit; scroll/focus the first invalid field.
3. **Destructive & High-Impact Confirmations:** Always require explicit confirmation via a shared `ConfirmDialog` before delete, revoke, suspend, disable 2FA/security, discard unsaved draft, or financial commit — clearly naming **what** is affected and **whether it can be undone**.
4. **Custom Pickers & Unsaved Changes:** Use accessible themed `DatePicker` (with month/year jumps) rather than inconsistent native date widgets where cross-browser UX matters. Warn before leaving dirty multi-step forms.
5. **Internationalization (i18n) & RTL Readiness:** Avoid hardcoded concatenated sentences (`"You have " + n + " items"`), use CSS logical properties (`ms-`, `me-`, `ps-`, `pe-`, `text-start`, `text-end`, `inset-inline-start`), and allow `30–40%` extra text expansion for translated labels.

---

## 5. Checklist

- [ ] Matches host repo's real framework, state, and styling conventions.
- [ ] Direct leaf imports only (zero barrel bloat into entry shells).
- [ ] Thin route/page shell (`< 100` lines); domain logic colocated in `features/<domain>/`.
- [ ] All 6 states implemented and visually checked.
- [ ] Zero `any`, concrete action verbs, `ConfirmDialog` on all destructive/irreversible actions.
- [ ] Error Boundary wraps async/dynamic chunks and GPU canvases.
