# GardaVolt BMS

GardaVolt BMS is a decoupled frontend for smart-building telemetry and device control. Its service and device models are structured for integration with ESP32 DevKit V1 controllers and a `smartbuilding-be` backend. The current services use local mock data; REST and WebSocket connections are not yet active.

## Architecture

The App Router pages compose reusable UI from three component layers. Hooks and Zustand stores provide view state, while `services/` owns device data and hardware reconciliation so a backend can replace the mocks without moving I/O into UI components.

### Device state and controls

- **Dual-state reconciliation:** Lighting devices keep `targetState` (the requested state) separate from `actualState` (the confirmed hardware state). The UI requests a change optimistically and indicates syncing until confirmation. The current service simulates confirmation with a 500 ms delay.
- **Floor and zone filters:** The floor selector filters devices across views. `ZoneMasterControl` shares a stable zone key with the displayed device cards, scopes bulk actions to that selection, and resets the zone to `ALL` when the floor changes.
- **Command palette:** Press `Ctrl+K` or `Cmd+K` to find device nodes, search by room or node code, change floors, or open upcoming subsystem previews.
- **Localization:** The interface can switch immediately between English (`EN`) and Indonesian (`ID`). Zone option values remain stable internal keys while labels are translated.
- **Themes:** Soft Dark is the default. Soft Light and Soft Dark use low-glare semantic color tokens; the selected theme is stored in browser local storage.
- **Phased rollout:** Lighting controls are active in the mock frontend. HVAC, CCTV, and Access are visible as upcoming modules.

### Directory structure

```text
app/
  (auth)/login/page.tsx
  (dashboard)/
    layout.tsx
    page.tsx
    lighting/page.tsx
    nodes/page.tsx
  globals.css
  layout.tsx
components/
  core/
    Action/
      Button/
      LanguageSwitcher/
      TactileSwitch/
      ThemeSwitcher/
    Display/
      MetricCounter/
      PanelCard/
      StatusBadge/
    Feedback/
      ComingSoonModal/
      CommandPalette/
    icons/
  modules/
    Devices/
      DeviceCard/
      DeviceGrid/
      ZoneMasterControl/
    Cctv/CctvPreviewCard/
  templates/
    PageHeader/
    Sidebar/
    Topbar/
hooks/
  useBuildingMetrics.ts
  useFilteredDevices.ts
lib/
  constants.ts
  i18n.ts
  utils.ts
services/
  apiClient.ts
  deviceService.ts
  realtimeService.ts
store/
  useBuildingStore.ts
  useUiStore.ts
types/
  building.ts
```

## Tech stack

Versions below are the dependency specifications in `package.json`; a `^` is the declared compatible version range.

| Technology | Version |
| --- | --- |
| Next.js App Router | `16.4.6` |
| React / React DOM | `19.3.0` |
| TypeScript | `^5` |
| Tailwind CSS | `4.3.3` |
| Zustand | `^5.1.0` |
| Framer Motion | `^14.14.0` |
| `cmdk` | `^1.1.1` |
| Sonner | `^2.0.8` |
| `lucide-react` | `^1.82.0` |
| `clsx` | `^2.1.1` |
| `tailwind-merge` | `^3.7.1` |

## Getting started

### Requirements

- Node.js compatible with the installed Next.js version
- npm or Yarn

### Install and run

```bash
npm install
npm run dev
```

Alternatively, install with `yarn install`. Open [http://localhost:3000](http://localhost:3000).

Available project scripts:

```bash
npm run dev
npm run lint
npm run build
npm run start
```

### Backend environment

When connecting to `smartbuilding-be`, create a root `.env.local` and replace the example URLs with the backend's configured origins and paths:

```dotenv
NEXT_PUBLIC_API_URL=http://localhost:3001/api
NEXT_PUBLIC_WS_URL=ws://localhost:3001/ws
```

`NEXT_PUBLIC_*` values are included in browser bundles and must not contain secrets. At present, the service mocks do not read these variables; connect them in `services/apiClient.ts` and `services/realtimeService.ts` as part of backend integration.

## Backend and hardware integration contract

`services/deviceService.ts` is the adapter for loading devices and reconciling lighting commands. It currently returns local mock data through `services/apiClient.ts`. `services/realtimeService.ts` currently reports a simulated connected broker. Keep network and WebSocket code inside `services/` when replacing these implementations.

The frontend device model is defined in `types/building.ts`. REST responses should be normalized to this model before they reach the Zustand store. A device has the following common fields:

| Field | Type | Meaning |
| --- | --- | --- |
| `id` | `string` | Stable application device identifier |
| `nodeCode` | `string` | Hardware address or readable node code, for example `ESP32_L1_01` |
| `name` | `string` | Device display name |
| `category` | `lighting`, `hvac`, `cctv`, or `access` | Subsystem type |
| `floor` | `number` | Floor number |
| `zone` | `string` | Stable zone key, not a localized label |
| `isOnline` | `boolean` | Latest controller connectivity state |
| `isAvailable` | `boolean` | Whether the module is enabled for control |
| `lastHeartbeat` | `string` | ISO 8601 timestamp when available |

Lighting devices also include `targetState`, `actualState`, and `wattage`. CCTV devices include `resolution`. For example, an active lighting record can be represented as:

```json
{
  "id": "light-l1-lobby",
  "nodeCode": "ESP32_L1_01",
  "name": "Lobby downlights",
  "category": "lighting",
  "floor": 1,
  "zone": "Main Lobby",
  "isOnline": true,
  "isAvailable": true,
  "targetState": true,
  "actualState": true,
  "wattage": 420,
  "lastHeartbeat": "2026-11-28T03:07:00+07:00"
}
```

The following endpoint and event names are a suggested integration contract, not an implemented backend protocol:

- `GET /devices` returns a `BuildingDevice[]`.
- `POST /devices/{id}/state` accepts `{ "targetState": false }` and returns the reconciled device record. An accepted command alone should not be treated as hardware confirmation.
- A WebSocket update can use an envelope such as:

```json
{
  "type": "device.updated",
  "data": {
    "id": "light-l1-lobby",
    "isOnline": true,
    "actualState": false,
    "lastHeartbeat": "2026-11-28T03:08:00+07:00"
  }
}
```

The backend or service adapter should update `actualState` only after a controller reports the confirmed state. Keep `targetState` as the desired state while reconciliation is pending. When a node is offline, the frontend disables direct toggles and does not send the command.

For ESP32 DevKit V1 firmware, expose a stable `nodeCode`, report online state and heartbeat, and publish confirmed relay state. Translate firmware-specific MQTT topics or payloads into the REST/WebSocket model in the backend or service adapter rather than coupling components to firmware details.
