import type { FloorFilter } from "./constants";
import type { SystemCategory } from "@/types";

export const EN = {
  floors: {
    all: "All Floors",
    floor1: "Floor 1",
    floor2: "Floor 2",
    floor3: "Floor 3",
  },
  sidebar: {
    operations: "OPERATIONS",
    buildingSystems: "BUILDING SYSTEMS",
    overview: "Overview",
    lightingPower: "Lighting & Power",
    deviceNodes: "Device Nodes",
    commandPalette: "Command palette",
    soon: "SOON",
    expandNavigation: "Expand navigation",
    collapseNavigation: "Collapse navigation",
    mobileNavigation: "Mobile navigation",
    closeMobileNavigation: "Close navigation",
    brandHome: "Northstar building systems home",
  },
  systems: {
    lighting: "Lighting & Power",
    hvac: "HVAC & Climate",
    cctv: "CCTV & Security",
    access: "Access Control",
  },
  categories: {
    lighting: "Lighting",
    hvac: "HVAC",
    cctv: "CCTV",
    access: "Access",
  },
  topbar: {
    selectedFloor: "Selected floor",
    quickCommand: "Quick command",
    ctrlK: "Ctrl K",
    emergencyMasterOff: "Emergency Master Off",
    emergencyShort: "Master Off",
    brokerOnline: "BROKER ONLINE",
    brokerOffline: "BROKER OFFLINE",
    brokerLabel: "BROKER",
    openNavigation: "Open navigation",
  },
  languageSwitcher: {
    label: "Choose language",
  },
  themeSwitcher: {
    switchToLight: "Switch to light mode",
    switchToDark: "Switch to dark mode",
  },
  pageHeader: {
    eyebrow: "Building operations",
  },
  overview: {
    title: "Building overview",
    subtitle: "Live status and control for Northstar operations.",
    activeLights: "Active Lights",
    activeLightsDetail: "Confirmed hardware state",
    totalPower: "Total Power",
    totalPowerDetail: "From active lighting circuits",
    onlineNodes: "Online ESP32 Nodes",
    onlineNodesDetail: "Lighting controllers connected",
    activeSubsystems: "Active Subsystems",
    activeSubsystemsDetail: "Of 4 building systems",
    lightingControls: "Lighting controls",
    lightingControlsDetail: "Changes reconcile against ESP32 hardware state.",
    securityMonitoring: "Security monitoring",
    cameraPreview: "Camera infrastructure preview, Phase 2 rollout.",
    cameras: "CAMERAS",
    noCameras: "No camera preview data available.",
  },
  lightingPage: {
    title: "Lighting & Power",
    subtitle: "Control lighting relays and monitor ESP32 synchronization.",
    nodes: "Lighting nodes",
    devices: "DEVICES",
  },
  nodesPage: {
    title: "Device nodes",
    subtitle: "ESP32 controller registry and last reported heartbeat.",
    node: "Node",
    assignment: "Assignment",
    system: "System",
    status: "Status",
    lastHeartbeat: "Last heartbeat",
    lightingRelay: "Lighting relay",
    floor: "Floor",
    notConnected: "Not connected",
  },
  devices: {
    online: "ONLINE",
    offline: "OFFLINE",
    syncing: "SYNCING",
    powerOn: "ON",
    powerOff: "OFF",
    phase2: "PHASE 2",
    soon: "SOON",
    synchronizing: "Synchronizing",
    module: "module",
    details: "Details",
    empty: "No devices match the selected floor and zone.",
    toggleLabel: "Toggle {{name}}",
  },
  deviceNames: {
    "light-l1-lobby": "Lobby downlights",
    "light-l1-west": "West corridor",
    "light-l1-meeting": "Meeting suite",
    "light-l2-open": "Open office",
    "light-l2-lab": "Prototype lab",
    "light-l3-board": "Boardroom",
    "light-l3-terrace": "Terrace perimeter",
    "hvac-l1": "Floor 1 climate",
    "hvac-l2": "Floor 2 climate",
    "access-lobby": "Lobby entry",
    "camera-lobby": "Lobby overview",
    "camera-loading": "Loading bay",
  },
  zoneNames: {
    "Main Lobby": "Main Lobby",
    "West Wing": "West Wing",
    "Meeting Rooms": "Meeting Rooms",
    "North Office": "North Office",
    Engineering: "Engineering",
    Executive: "Executive",
    Outdoor: "Outdoor",
    Mechanical: "Mechanical",
    "Service Entrance": "Service Entrance",
  },
  zones: {
    title: "Zone master control",
    count: "{{count}} lighting nodes in scope",
    select: "Select lighting zone",
    all: "All zones",
    turnAllOn: "Turn all on",
    turnAllOff: "Turn all off",
  },
  cctv: {
    noSignal: "NO SIGNAL",
    recording: "REC",
    comingSoon: "COMING SOON",
  },
  commandPalette: {
    label: "Building command palette",
    placeholder: "Search rooms, nodes, floors...",
    escape: "ESC",
    noMatches: "No matching commands.",
    floors: "FLOORS",
    lightingNodes: "LIGHTING NODES",
    phase2Systems: "PHASE 2 SYSTEMS",
    turnOff: "Turn off",
    turnOn: "Turn on",
  },
  comingSoon: {
    closeDialog: "Close dialog",
    soon: "SOON",
    moduleStatus: "Module status",
    rollout: "{{category}} hardware rollout is in Phase 2.",
    understood: "Understood",
    notes: {
      lighting: "ESP32 relay integration is active for lighting controls.",
      hvac: "HVAC gateway and environmental sensor integration is scheduled for Phase 2.",
      cctv: "Camera stream and recording gateway integration is scheduled for Phase 2.",
      access: "Door controller and credential management integration is scheduled for Phase 2.",
    },
  },
  notifications: {
    nodeOffline: "{{nodeCode}} is offline. Command not sent.",
    nodeOn: "{{nodeCode}} ON confirmed",
    nodeOff: "{{nodeCode}} OFF confirmed",
    masterOff: "Lighting shutdown command sent to {{count}} nodes",
    emergencyOff: "Emergency master off initiated",
  },
} as const;

type Widen<T> = T extends string ? string : { [K in keyof T]: Widen<T[K]> };

export type TranslationDictionary = Widen<typeof EN>;
export type Locale = "en" | "id";

export const ID: TranslationDictionary = {
  floors: {
    all: "Semua Lantai",
    floor1: "Lantai 1",
    floor2: "Lantai 2",
    floor3: "Lantai 3",
  },
  sidebar: {
    operations: "OPERASIONAL",
    buildingSystems: "SISTEM GEDUNG",
    overview: "Ringkasan",
    lightingPower: "Pencahayaan & Daya",
    deviceNodes: "Node Perangkat",
    commandPalette: "Panel perintah",
    soon: "SEGERA",
    expandNavigation: "Buka navigasi",
    collapseNavigation: "Tutup navigasi",
    mobileNavigation: "Navigasi seluler",
    closeMobileNavigation: "Tutup navigasi",
    brandHome: "Beranda sistem gedung Northstar",
  },
  systems: {
    lighting: "Pencahayaan & Daya",
    hvac: "HVAC & Iklim",
    cctv: "CCTV & Keamanan",
    access: "Kontrol Akses",
  },
  categories: {
    lighting: "Pencahayaan",
    hvac: "HVAC",
    cctv: "CCTV",
    access: "Akses",
  },
  topbar: {
    selectedFloor: "Lantai terpilih",
    quickCommand: "Perintah cepat",
    ctrlK: "Ctrl K",
    emergencyMasterOff: "Matikan Semua Darurat",
    emergencyShort: "Matikan Semua",
    brokerOnline: "BROKER ONLINE",
    brokerOffline: "BROKER OFFLINE",
    brokerLabel: "BROKER",
    openNavigation: "Buka navigasi",
  },
  languageSwitcher: {
    label: "Pilih bahasa",
  },
  themeSwitcher: {
    switchToLight: "Beralih ke mode terang",
    switchToDark: "Beralih ke mode gelap",
  },
  pageHeader: {
    eyebrow: "Operasional gedung",
  },
  overview: {
    title: "Ringkasan gedung",
    subtitle: "Status langsung dan kontrol operasional Northstar.",
    activeLights: "Lampu Aktif",
    activeLightsDetail: "Status perangkat terkonfirmasi",
    totalPower: "Total Daya",
    totalPowerDetail: "Dari sirkuit pencahayaan aktif",
    onlineNodes: "Node ESP32 Online",
    onlineNodesDetail: "Kontroler pencahayaan terhubung",
    activeSubsystems: "Subsistem Aktif",
    activeSubsystemsDetail: "Dari 4 sistem gedung",
    lightingControls: "Kontrol pencahayaan",
    lightingControlsDetail: "Perubahan disinkronkan dengan status perangkat ESP32.",
    securityMonitoring: "Pemantauan keamanan",
    cameraPreview: "Pratinjau infrastruktur kamera, tahap 2.",
    cameras: "KAMERA",
    noCameras: "Data pratinjau kamera tidak tersedia.",
  },
  lightingPage: {
    title: "Pencahayaan & Daya",
    subtitle: "Kontrol relai pencahayaan dan pantau sinkronisasi ESP32.",
    nodes: "Node pencahayaan",
    devices: "PERANGKAT",
  },
  nodesPage: {
    title: "Node perangkat",
    subtitle: "Registri kontroler ESP32 dan waktu heartbeat terakhir.",
    node: "Node",
    assignment: "Penempatan",
    system: "Sistem",
    status: "Status",
    lastHeartbeat: "Heartbeat terakhir",
    lightingRelay: "Relai pencahayaan",
    floor: "Lantai",
    notConnected: "Tidak terhubung",
  },
  devices: {
    online: "ONLINE",
    offline: "OFFLINE",
    syncing: "MENYINKRONKAN",
    powerOn: "NYALA",
    powerOff: "MATI",
    phase2: "FASE 2",
    soon: "SEGERA",
    synchronizing: "Menyinkronkan",
    module: "modul",
    details: "Detail",
    empty: "Tidak ada perangkat yang cocok dengan lantai dan zona yang dipilih.",
    toggleLabel: "Alihkan {{name}}",
  },
  deviceNames: {
    "light-l1-lobby": "Lampu downlight lobi",
    "light-l1-west": "Koridor barat",
    "light-l1-meeting": "Ruang rapat",
    "light-l2-open": "Kantor terbuka",
    "light-l2-lab": "Lab prototipe",
    "light-l3-board": "Ruang rapat direksi",
    "light-l3-terrace": "Area perimeter teras",
    "hvac-l1": "Iklim lantai 1",
    "hvac-l2": "Iklim lantai 2",
    "access-lobby": "Pintu masuk lobi",
    "camera-lobby": "Tampilan lobi",
    "camera-loading": "Area bongkar muat",
  },
  zoneNames: {
    "Main Lobby": "Lobi Utama",
    "West Wing": "Sayap Barat",
    "Meeting Rooms": "Ruang Rapat",
    "North Office": "Kantor Utara",
    Engineering: "Teknik",
    Executive: "Eksekutif",
    Outdoor: "Area Luar",
    Mechanical: "Ruang Mekanis",
    "Service Entrance": "Pintu Layanan",
  },
  zones: {
    title: "Kontrol utama zona",
    count: "{{count}} node pencahayaan dalam cakupan",
    select: "Pilih zona pencahayaan",
    all: "Semua zona",
    turnAllOn: "Nyalakan semua",
    turnAllOff: "Matikan semua",
  },
  cctv: {
    noSignal: "TIDAK ADA SINYAL",
    recording: "REK",
    comingSoon: "SEGERA HADIR",
  },
  commandPalette: {
    label: "Panel perintah gedung",
    placeholder: "Cari ruangan, node, lantai...",
    escape: "ESC",
    noMatches: "Tidak ada perintah yang cocok.",
    floors: "LANTAI",
    lightingNodes: "NODE PENCAHAYAAN",
    phase2Systems: "SISTEM FASE 2",
    turnOff: "Matikan",
    turnOn: "Nyalakan",
  },
  comingSoon: {
    closeDialog: "Tutup dialog",
    soon: "SEGERA",
    moduleStatus: "Status modul",
    rollout: "Implementasi perangkat keras {{category}} berada pada tahap 2.",
    understood: "Mengerti",
    notes: {
      lighting: "Integrasi relai ESP32 untuk kontrol pencahayaan sudah aktif.",
      hvac: "Integrasi gateway HVAC dan sensor lingkungan dijadwalkan pada tahap 2.",
      cctv: "Integrasi streaming kamera dan gateway perekaman dijadwalkan pada tahap 2.",
      access: "Integrasi kontroler pintu dan pengelolaan kredensial dijadwalkan pada tahap 2.",
    },
  },
  notifications: {
    nodeOffline: "{{nodeCode}} sedang offline. Perintah tidak dikirim.",
    nodeOn: "{{nodeCode}} status NYALA terkonfirmasi",
    nodeOff: "{{nodeCode}} status MATI terkonfirmasi",
    masterOff: "Perintah pemadaman dikirim ke {{count}} node",
    emergencyOff: "Pemadaman darurat semua lampu dimulai",
  },
};

export const TRANSLATIONS: Record<Locale, TranslationDictionary> = {
  en: EN,
  id: ID,
};

const FLOOR_KEYS: Record<FloorFilter, keyof TranslationDictionary["floors"]> = {
  "All Floors": "all",
  "Floor 1": "floor1",
  "Floor 2": "floor2",
  "Floor 3": "floor3",
};

export function getFloorLabel(
  floor: FloorFilter,
  translations: TranslationDictionary,
): string {
  return translations.floors[FLOOR_KEYS[floor]];
}

export function getDeviceName(
  id: string,
  fallback: string,
  translations: TranslationDictionary,
): string {
  return id in translations.deviceNames
    ? translations.deviceNames[id as keyof typeof translations.deviceNames]
    : fallback;
}

export function getZoneName(
  zone: string,
  translations: TranslationDictionary,
): string {
  return zone in translations.zoneNames
    ? translations.zoneNames[zone as keyof typeof translations.zoneNames]
    : zone;
}

export function getSystemName(
  category: SystemCategory,
  translations: TranslationDictionary,
): string {
  return translations.systems[category];
}

export function interpolate(
  template: string,
  values: Record<string, string | number>,
): string {
  return template.replace(/\{\{(\w+)\}\}/g, (_, key: string) =>
    String(values[key] ?? ""),
  );
}
