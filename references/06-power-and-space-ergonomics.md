# 06 — POWER & SPACE Pillars: Density, Ergonomics, Keyboard, Offline & Mobile-Native

> **Goal:** Maximize **useful work per square pixel and per keystroke** — crisp spatial hierarchy, zero wasted chrome, instant keyboard mastery, resilient offline UX, and native-feeling mobile touch.

---

## 1. Space & Information Density Modes

Design **two intentional density modes** rather than one bloated compromise:

| Mode | Row Height | Control Height | Spacing / Padding | Best For |
| :--- | :---: | :---: | :---: | :--- |
| **Standard Workspace** | `40px` (`h-10`) | `36px` (`h-9`) | Comfortable (`p-4`–`p-6`, `gap-4`–`gap-6`) | Registries, settings, analytics, onboarding, master lists |
| **High-Density Operational** | `32px` (`h-8`) | `28–32px` (`h-7`–`h-8`) | Tight (`p-2`–`p-3`, `gap-2`) | Billing/POS counters, spreadsheets, trading desks, logs, triage queues |
| **Touch / Mobile Override** | `≥ 44px` hit area | `≥ 44px` hit area | Safe gutters (`px-4`, `env(safe-area-inset-*)`) | Phones & tablets (`pointer: coarse` / `< 768px`) |

### Spatial Hygiene Rules
1. **No Orphan Card Grids:** Inside cards/detail views, prefer structured `divide-y` rows or clean semantic `<Table />` columns over uneven orphan grids or jammed inline tags.
2. **Responsive Column Priority:** Assign explicit column tiers (`always visible` → `hidden md:table-cell` → `hidden lg:table-cell`) so laptops/split-screens never overflow horizontally; put secondary metadata in the slide-over Detail Sheet.
3. **Viewport-Safe Overlays:** Enable collision detection (`avoidCollisions={true}`) on all selects/popovers/menus; pass `side="top"` for bottom-anchored table pagination menus so they never clip outside the viewport edge.
4. **Prevent Flex/Grid Overflow:** Always set `min-w-0` on flex/grid children containing truncating text, tables, or scrollable regions — the primary cause of unexpected horizontal overflow.
5. **Respect Visual Restraint:** Limit each card/row to 1 primary datum + 2–3 supporting bits + 1 primary action (move rare actions into a `...` menu or detail sheet).

---

## 2. Power-User Keyboard & Command-Palette Architecture

1. **Single Navigation Manifest:** Drive sidebar links, breadcrumbs, **and** the global Command Palette (`Ctrl+K` / `Cmd+K`) from **one config file** filtered by user role/permissions/entitlements. Zero mismatched menus!
2. **Consistent Shortcuts (Discoverable via `?` or `<kbd>` hints):**
   - `Ctrl+K` / `Cmd+K`: Command Palette / global jump search
   - `/` : Focus current table/list search input (when not typing in an input)
   - `Esc`: Close topmost modal/sheet/popover/palette
   - `↑` / `↓` / `Enter`: Navigate rows & open detail (zero animation delay!)
   - `F2`–`F10` or `Alt+<key>`: High-frequency terminal actions (documented clearly inside a compact help modal)
3. **Ignore shortcuts while typing:** Never hijack `/` or letter shortcuts when focus is inside `<input>`, `<textarea>`, `<select>`, or `[contenteditable]`.
4. **Fast Undo & Optimistic Flow:** Offer `Undo` toasts (5–8s window) for reversible actions (archive, dismiss, reorder, remove draft line) instead of spamming blocking confirm popups on harmless edits. Reserve `ConfirmDialog` for destructive/irreversible actions.

---

## 3. Resilience, Offline-First & Concurrency UX

1. **Non-Blocking Connection Banner:** Show a compact, calm status indicator (`Online` / `Offline — N queued` / `Syncing`) — never cover the workspace with a blocking modal when Wi-Fi flickers.
2. **Double-Submit & Idempotency Guard:** Disable submit button and show inline spinner on first click; attach a unique `Idempotency-Key` (e.g. UUIDv7) on checkout/payment/critical write requests so flaky retries never double-charge or double-create!
3. **Draft Persistence (Non-Sensitive Only):** Persist non-secret multi-step form drafts cleanly so accidental refreshes don't wipe 10 minutes of work — clear on commit or logout!
4. **Safe Polling & Realtime:** Pause polling when `document.hidden === true`, back off exponentially on errors (`1s → 2s → 4s → max 30s`), prefer WebSockets/SSE over tight `setInterval` polling.
5. **Memory-Clean Subscriptions:** Always unsubscribe WebSockets, timers, `AbortController`, and window listeners on unmount.

---

## 4. Mobile-Native Polish (Kill "Website in a Browser" Feel)

- **Dynamic Viewport Height:** Use `100dvh` (with `100vh` fallback) instead of raw `100vh` so mobile address bars never clip bottom buttons/bars.
- **Safe Areas (Notches / Home Indicator):** Add `viewport-fit=cover` and pad fixed bars with `env(safe-area-inset-top/right/bottom/left)`.
- **Touch Feedback & Hover Isolation:**
  - Wrap hover-only styles in `@media (hover: hover) and (pointer: fine)` so buttons don't stay "stuck hovered" after a tap!
  - Set `touch-action: manipulation` on interactive controls (eliminates tap delay) and `-webkit-tap-highlight-color: transparent` paired with an explicit `:active` state.
  - Prevent accidental text selection on draggable/hold buttons (`user-select: none` ONLY on interactive controls, never body copy!).
- **Scroll Behavior:** Use `overscroll-behavior: contain` inside drawers/sheets/modals so scrolling a drawer never pulls/scrolls the page behind it.
- **Prevent iOS Input Auto-Zoom:** Keep form inputs `≥ 16px` (`text-base`) on `< 768px` screens.
- **Theme Color Meta:** Sync `<meta name="theme-color">` with active light/dark `--background` so mobile status bars match cleanly.

---

## 5. Checklist

- [ ] Explicit density mode selected (`40px` standard, `32px` high-density, `≥ 44px` touch).
- [ ] `min-w-0` applied to flex/grid wrappers; zero horizontal overflow across all breakpoints.
- [ ] Overlays use collision avoidance (`side="top"` on bottom pagination selects).
- [ ] Single nav config powers sidebar + `Ctrl+K`; shortcuts ignore typing inputs.
- [ ] Non-blocking offline indicator, idempotent critical submits, and visibility-aware polling.
- [ ] Mobile-native CSS (`100dvh`, safe-area insets, `@media (hover: hover)`, `≥ 16px` inputs, `overscroll-behavior: contain`).
