# FRONTEND.md - Architecture & Copilot Generation Rules

## 1. Tech Stack & Interactive Libraries

- **Framework:** Next.js (App Router) with TypeScript (`strict: true`)
- **Styling:** Tailwind CSS, `clsx`, `tailwind-merge`
- **State Management:** Zustand
- **Animations & Micro-Interactions:** `framer-motion`
- **Command Palette (Keyboard Control):** `cmdk` (`Ctrl+K` quick device & floor search/toggle)
- **Operational Notifications:** `sonner` (styled with the active theme's `--bg-surface`, `--border-subtle`, and `--text-primary` tokens)
- **Icons:** `lucide-react` (`16px` or `18px`, `strokeWidth={1.75}`)

Install command:

````bash
yarn add zustand framer-motion lucide-react cmdk sonner clsx tailwind-merge

## 2. Core Architectural Principles (Decoupled, DRY & Phased Rollout)

1. **Strict Service Layer Isolation:**
   UI components must never call `fetch`, `axios`, or WebSocket APIs directly. All data operations must go through `services/` so mock services can be swapped for a decoupled backend (REST/WebSocket/MQTT bridge) without touching UI code.
2. **Phased Module Activation (Lighting Active, Full Suite Visible):**
   All building subsystems (`lighting`, `hvac`, `cctv`, `access`) are rendered in the dashboard overview and navigation sidebar to showcase the complete smart building architecture.
   - Only `lighting` executes live state mutations (`toggleDevice`).
   - Clicking or interacting with `hvac`, `cctv`, or `access` items (in Sidebar, Overview summary cards, or Device Grid) intercepts the action and opens a centralized `<ComingSoonModal />` driven by Zustand UI state.
3. **Dual-State Reconciliation (`targetState` vs `actualState`):**
   Every controllable device tracks:
   - `targetState`: The desired state triggered by the user in the web dashboard.
   - `actualState`: The confirmed hardware state reported back by the ESP32 controller.
     UI updates `targetState` optimistically and displays a syncing state until `actualState === targetState`.
4. **Single Generic Device Card (DRY):**
   Use one polymorphic `<DeviceCard />` component that renders active switches when `device.isAvailable === true` (`lighting`) and routes clicks to `openComingSoonModal(featureName)` when `device.isAvailable === false` (`hvac`, `cctv`, `access`).
5. **Hierarchical Barrel Exports (`index.ts`):**
   Every component lives in its own folder with `[Name].tsx`, `[Name].interface.ts`, and `index.ts`, re-exported up through every parent directory to `components/index.ts`.

6. **Public Marketing and Authenticated Operations:**
   - `app/(marketing)/page.tsx` owns the public `/` landing page and uses a lightweight marketing layout. It must not mount the authenticated dashboard shell or its realtime connection.
   - Operational pages live in `app/(dashboard)/`; the overview route is `/overview`. `proxy.ts` protects operational routes while leaving `/` public.
   - Keep landing styles and the Industrial IoT palette scoped to `components/landing/`. Label local interactive previews as illustrative, and do not claim firmware, broker, or physical-switch behavior unless confirmed by the backend and device implementation.

7. Git & Commit Message Convention
After completing any requested feature or fix and verifying there are zero TypeScript errors:
1. Stage all changes (`git add .`).
2. Write a concise, descriptive commit message following Conventional Commits (`feat:`, `fix:`, `style:`, `refactor:`) with a short bullet body if multiple files were modified.
3. Commit and push the changes to the active GitHub branch (`git push`).

---

## 3. Folder Structure & Barrel Export Hierarchy

```text
smartbuilding-fe/
├── app/
│   ├── (marketing)/
│   │   ├── layout.tsx
│   │   └── page.tsx                     # Public landing page: /
│   ├── (auth)/
│   │   └── login/
│   │       └── page.tsx
│   ├── (dashboard)/
│   │   ├── layout.tsx
│   │   ├── overview/
│   │   │   └── page.tsx                 # Authenticated overview: /overview
│   │   ├── lighting/
│   │   │   └── page.tsx                 # Full active Lighting control view
│   │   └── nodes/
│   │       └── page.tsx                 # ESP32 hardware node status view
│   ├── favicon.ico
│   ├── globals.css
│   └── layout.tsx
│
├── assets/
│   └── images/
│
├── components/
│   ├── landing/                         # Public marketing UI and bespoke SVG illustrations
│   ├── core/
│   │   ├── Action/
│   │   │   ├── Button/
│   │   │   │   ├── Button.interface.ts
│   │   │   │   ├── Button.tsx
│   │   │   │   └── index.ts
│   │   │   ├── TactileSwitch/
│   │   │   │   ├── TactileSwitch.interface.ts
│   │   │   │   ├── TactileSwitch.tsx
│   │   │   │   └── index.ts
│   │   │   └── index.ts
│   │   ├── Display/
│   │   │   ├── PanelCard/
│   │   │   │   ├── PanelCard.interface.ts
│   │   │   │   ├── PanelCard.tsx
│   │   │   │   └── index.ts
│   │   │   ├── StatusBadge/
│   │   │   │   ├── StatusBadge.interface.ts
│   │   │   │   ├── StatusBadge.tsx
│   │   │   │   └── index.ts
│   │   │   ├── MetricCounter/
│   │   │   │   ├── MetricCounter.interface.ts
│   │   │   │   ├── MetricCounter.tsx
│   │   │   │   └── index.ts
│   │   │   └── index.ts
│   │   ├── Feedback/
│   │   │   ├── ComingSoonModal/
│   │   │   │   ├── ComingSoonModal.interface.ts
│   │   │   │   ├── ComingSoonModal.tsx
│   │   │   │   └── index.ts
│   │   │   ├── CommandPalette/
│   │   │   │   ├── CommandPalette.interface.ts
│   │   │   │   ├── CommandPalette.tsx
│   │   │   │   └── index.ts
│   │   │   └── index.ts
│   │   ├── icons/
│   │   │   ├── Icon.interface.ts
│   │   │   ├── Icon.ts
│   │   │   └── index.ts
│   │   └── index.ts
│   │
│   ├── modules/
│   │   ├── Devices/
│   │   │   ├── DeviceCard/
│   │   │   │   ├── DeviceCard.interface.ts
│   │   │   │   ├── DeviceCard.tsx
│   │   │   │   └── index.ts
│   │   │   ├── DeviceGrid/
│   │   │   │   ├── DeviceGrid.interface.ts
│   │   │   │   ├── DeviceGrid.tsx
│   │   │   │   └── index.ts
│   │   │   ├── ZoneMasterControl/
│   │   │   │   ├── ZoneMasterControl.interface.ts
│   │   │   │   ├── ZoneMasterControl.tsx
│   │   │   │   └── index.ts
│   │   │   └── index.ts
│   │   ├── Cctv/
│   │   │   ├── CctvPreviewCard/
│   │   │   │   ├── CctvPreviewCard.interface.ts
│   │   │   │   ├── CctvPreviewCard.tsx
│   │   │   │   └── index.ts
│   │   │   └── index.ts
│   │   └── index.ts
│   │
│   ├── templates/
│   │   ├── Sidebar/
│   │   │   ├── Sidebar.interface.ts
│   │   │   ├── Sidebar.tsx
│   │   │   └── index.ts
│   │   ├── Topbar/
│   │   │   ├── Topbar.interface.ts
│   │   │   ├── Topbar.tsx
│   │   │   └── index.ts
│   │   ├── PageHeader/
│   │   │   ├── PageHeader.interface.ts
│   │   │   ├── PageHeader.tsx
│   │   │   └── index.ts
│   │   └── index.ts
│   │
│   └── index.ts
│
├── hooks/
│   ├── common/
│   │   ├── useDebouncedValue.ts
│   │   └── index.ts
│   ├── building/
│   │   ├── useBuildingMetrics.ts
│   │   ├── useFilteredDevices.ts
│   │   ├── useReconciliation.ts
│   │   └── index.ts
│   └── index.ts
│
├── services/
│   ├── http/
│   │   ├── client.ts
│   │   ├── authToken.ts
│   │   └── index.ts
│   ├── api/
│   │   ├── auth/       # auth.service.ts, auth.types.ts, index.ts
│   │   ├── buildings/  # buildings.service.ts, buildings.types.ts, index.ts
│   │   ├── devices/    # devices.service.ts, devices.types.ts, index.ts
│   │   ├── nodes/      # nodes.service.ts, nodes.types.ts, index.ts
│   │   ├── schedules/  # schedules.service.ts, schedules.types.ts, index.ts
│   │   ├── telemetry/  # telemetry.service.ts, telemetry.types.ts, index.ts
│   │   ├── users/      # users.service.ts, users.types.ts, index.ts
│   │   └── index.ts
│   ├── realtime/
│   │   ├── socket.service.ts
│   │   └── index.ts
│   └── index.ts
│
├── store/
│   ├── auth/
│   │   ├── useAuthStore.ts
│   │   └── index.ts
│   ├── building/
│   │   ├── useBuildingStore.ts
│   │   └── index.ts
│   ├── ui/
│   │   ├── useUIStore.ts                # Manages ComingSoonModal & CommandPalette state
│   │   └── index.ts
│   └── index.ts
│
├── types/
│   ├── auth/
│   │   ├── admin.ts
│   │   └── index.ts
│   ├── building/
│   │   ├── building.ts
│   │   └── index.ts
│   └── index.ts
│
├── lib/
│   ├── config/
│   │   ├── constants.ts
│   │   └── index.ts
│   ├── i18n/
│   │   ├── i18n.ts
│   │   └── index.ts
│   ├── utils/
│   │   ├── utils.ts
│   │   └── index.ts
│   └── index.ts
│
├── DESIGN.md                            # Optional design reference when present
└── FRONTEND.md
````

Import from the root barrels (`@/hooks`, `@/lib`, `@/store`, and `@/types`) in application code. Domain-level barrels may be used inside their own domain. Keep files grouped under `common` or `building` for hooks, `config`, `i18n`, or `utils` for libraries, and `auth`, `building`, or `ui` for stores. Type definitions belong under `types/auth` or `types/building`. Each domain and root barrel must re-export its public API.
