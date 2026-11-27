# DESIGN.md - Smart Building Control System (BMS)

## 1. Visual Direction & Design Philosophy

The interface follows an **Industrial Precision & Tactical Clarity** approach, modeled after modern Building Management Systems (BMS) and engineering hardware consoles.

To avoid generic "AI-slop" aesthetics, strictly adhere to these rules:

- **No decorative gradients or neon glows:** Do not use purple/blue radial gradients, heavy drop shadows, or blurry glassmorphism overlays.
- **Matte surfaces with 1px hairline borders:** Separate visual hierarchy using crisp 1px borders and subtle surface contrast.
- **Tabular monospace for operational data:** Use `tabular-nums` monospace typography for all device codes (`ESP32_L1_01`), wattages, temperatures, and CCTV timestamps so live updates never cause layout shifts.
- **Natural punctuation:** Avoid em dashes in UI copy and documentation.

---

## 2. Color System

Use semantic CSS variables for all surfaces, borders, and text. Both themes use matte, low-glare neutrals and transition between values in 150ms.

### Soft Dark Mode (Default)

Applied with `data-theme="dark"`:

- `--bg-primary`: `#121417` (Soft Charcoal)
- `--bg-surface`: `#181B20` (Muted Graphite)
- `--bg-elevated`: `#20242B` (Soft Slate)
- `--border-subtle`: `#282D35`
- `--border-active`: `#3A414C`
- `--text-primary`: `#E6E8EC` (Soft Off-White)
- `--text-secondary`: `#9AA1AC`
- `--text-muted`: `#6C737F`
- `--accent-primary`: `#D8DCE3`

### Soft Light Mode

Applied with `data-theme="light"`:

- `--bg-primary`: `#F3F4F6` (Warm Alabaster Gray)
- `--bg-surface`: `#FAFBFD` (Soft Paper Matte)
- `--bg-elevated`: `#EAECEF` (Subtle Cool Stone)
- `--border-subtle`: `#DCE0E6`
- `--border-active`: `#C4CAD3`
- `--text-primary`: `#1F242D` (Soft Charcoal Ink)
- `--text-secondary`: `#5A6270`
- `--text-muted`: `#858E9C`
- `--accent-primary`: `#272D37`

### Semantic & Operational Signal Colors

These signals remain consistent across themes:

- **Active / Online / ON:** `#10B981` (Signal Emerald, reserved strictly for active switches and online node indicators)
- **Pending / Syncing / Module Preview:** `#F59E0B` (Amber Alert, shown while `targetState !== actualState` or for `PHASE 2` module badges)
- **Offline / Fault / Alarm:** `#EF4444` (Crimson Signal, shown when a controller disconnects or a fault occurs)

Map these values to semantic CSS variables such as `--signal-emerald`, `--signal-amber`, and `--signal-crimson`. Use `--text-on-accent` for legible text on the primary action accent.

---

## 3. Typography & Scale

- **Primary UI Font:** `Plus Jakarta Sans` or `Inter` (Weights: `400`, `500`, `600`).
- **Technical / Telemetry Font:** `JetBrains Mono` (`font-variant-numeric: tabular-nums`).

### Type Scale

- **Page Title:** `20px`, `font-semibold`, tracking `-0.02em`
- **Section Header:** `14px`, `font-medium`, uppercase, tracking `0.05em`, color `var(--text-secondary)`
- **Card Title:** `15px`, `font-medium`, color `var(--text-primary)`
- **Device Code / Telemetry:** `12px`, `JetBrains Mono`, color `var(--text-muted)`

---

## 4. Layout & Grid System

- **Navigation Sidebar (Left):** Fixed `240px` width on desktop (collapsible to `64px` icon rail) displaying the full building suite:
  - _Overview_ (Active, displays all subsystem cards)
  - _Lighting & Power_ (Active, primary hardware control)
  - _HVAC & Climate_ (Visible with subtle `SOON` tag; triggers Coming Soon modal on click)
  - _CCTV & Security_ (Visible with subtle `SOON` tag; triggers Coming Soon modal on click)
  - _Access Control_ (Visible with subtle `SOON` tag; triggers Coming Soon modal on click)
  - _Device Nodes (ESP32)_ (Active, hardware node registry)
  - Below `768px`, use a `260px` slide-over drawer opened by the Topbar menu button. Keep the same navigation links and system actions.
- **Top Status Bar:** Fixed `56px` height containing floor selector, quick command trigger (`Ctrl+K`), backend/broker connection badge, bilingual language switcher, theme toggle, and _Emergency Master Off_ action.
- **Main Content Grid:** 12-column responsive CSS grid with a consistent `16px` (`gap-4`) gutter.
- **Coming Soon Modal:** Centered `420px` matte dialog using `--bg-surface`, `--border-subtle`, and an 80% `--bg-primary` backdrop, displaying subsystem icon, module title, target hardware roadmap note, and a single crisp dismiss button.

---

## 5. Micro-Interactions, Tactile Feedback & Motion

Interactions must feel mechanical, immediate, and operator-focused:

1. **Tactile Switch Toggle (`framer-motion`):** Crisp spring transition (`stiffness: 500, damping: 35`) mimicking a physical toggle switch on active Lighting controls.
2. **State Syncing Feedback (`framer-motion`):** Subtle opacity pulse (`0.5` to `1`) on the `--signal-amber` status indicator whenever `targetState !== actualState`.
3. **Floor Filter Transitions (`framer-motion`):** Fast `150ms` (`easeOut`) layout transition via `AnimatePresence` with zero bounce.
4. **Command Palette (`cmdk`):** Instant `Ctrl+K` / `Cmd+K` operator command menu to search devices by code/room, switch floors, or trigger zone master switches via keyboard.
5. **Telemetry Toast Notifications (`sonner`):** Minimalist bottom-right matte toast alerts using `--bg-surface` and `--border-subtle`, confirming ESP32 state synchronization, master shutdowns, or offline node warnings.
