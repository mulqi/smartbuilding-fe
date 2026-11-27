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
		buildingSystems: "FACILITY SYSTEMS",
		overview: "Overview",
		lightingPower: "Lighting & Power",
		deviceNodes: "Devices",
		commandPalette: "Command palette",
		soon: "SOON",
		expandNavigation: "Expand navigation",
		collapseNavigation: "Collapse navigation",
		mobileNavigation: "Mobile navigation",
		closeMobileNavigation: "Close navigation",
		brandHome: "GardaVolt building systems home",
	},
	systems: {
		lighting: "Lighting & Power",
		hvac: "Climate Control",
		cctv: "Camera Security",
		access: "Door Access",
	},
	categories: {
		lighting: "Lighting",
		hvac: "Climate Control",
		cctv: "Cameras",
		access: "Door Access",
	},
	topbar: {
		selectedFloor: "Selected floor",
		quickCommand: "Quick command",
		ctrlK: "Ctrl K",
		emergencyMasterOff: "Emergency Shutdown",
		emergencyShort: "Shutdown",
		brokerOnline: "System Connected",
		brokerOffline: "System Offline",
		brokerCompactOnline: "CONNECTED",
		brokerCompactOffline: "OFFLINE",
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
		subtitle: "Live status and control for GardaVolt operations.",
		activeLights: "Active Lights",
		activeLightsDetail: "Currently turned on",
		totalPower: "Total Power",
		totalPowerDetail: "Current electricity usage",
		onlineNodes: "Connected Devices",
		onlineNodesDetail: "Ready to control",
		activeSubsystems: "Active Systems",
		activeSubsystemsDetail: "Of 4 building facilities",
		systemsOverview: "BUILDING SYSTEMS OVERVIEW",
		systemsOverviewDetail:
			"Monitor all building systems and control active lighting zones in real time.",
		systemActive: "Active",
		systemPhaseTwo: "Phase 2",
		securityMonitoring: "Security monitoring",
		cameraPreview: "Live camera viewing is coming soon.",
		cameras: "CAMERAS",
		noCameras: "No cameras are available.",
	},
	floorSections: {
		nodeCount: "{{count}} LIGHTS",
		deviceCount: "{{count}} DEVICES",
	},
	reconciliation: {
		lastReconciled: "Updated {{time}} ago",
		waiting: "Waiting for the first update",
	},
	lightingPage: {
		title: "Lighting & Power",
		subtitle: "Manage lights across floors and rooms.",
		nodes: "Lights",
		devices: "LIGHTS",
	},
	nodesPage: {
		title: "Devices",
		subtitle: "Building devices and their latest status.",
		node: "Device",
		assignment: "Area",
		system: "Function",
		status: "Status",
		lastHeartbeat: "Last update",
		lightingRelay: "Lighting",
		floor: "Floor",
		notConnected: "Not connected",
	},
	devices: {
		online: "ONLINE",
		offline: "OFFLINE",
		syncing: "SYNCING",
		phase2: "PHASE 2",
		soon: "SOON",
		synchronizing: "Updating",
		module: "module",
		details: "Details",
		empty: "No devices found for this floor and area.",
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
		"hvac-l1": "Floor 1 climate controls",
		"hvac-l2": "Floor 2 climate controls",
		"access-lobby": "Lobby door access",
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
		title: "Area Control",
		count: "{{count}} lights selected",
		deviceCount: "{{count}} devices selected",
		select: "Select an area",
		all: "All areas",
		turnAllOn: "Turn all on",
		turnAllOff: "Turn all off",
	},
	cctv: {
		noSignal: "NO LIVE FEED",
		recording: "RECORDING",
		comingSoon: "COMING SOON",
	},
	commandPalette: {
		label: "Building quick commands",
		placeholder: "Search rooms, devices, or floors...",
		escape: "ESC",
		noMatches: "No matching commands.",
		floors: "FLOORS",
		lightingNodes: "LIGHTS",
		phase2Systems: "COMING SOON",
		turnOff: "Turn off",
		turnOn: "Turn on",
	},
	comingSoon: {
		closeDialog: "Close dialog",
		soon: "SOON",
		moduleStatus: "Availability",
		rollout: "{{category}} will be available in a future update.",
		understood: "Understood",
		notes: {
			lighting: "Lighting controls are ready to use.",
			hvac: "Room temperature controls will be available in a future update.",
			cctv: "Live camera viewing will be available in a future update.",
			access: "Door access controls will be available in a future update.",
		},
	},
	notifications: {
		nodeOffline: "Lights in {{roomName}} are offline. No changes were made.",
		nodeOn: "{{roomName}} turned ON",
		nodeOff: "{{roomName}} turned OFF",
		masterOff: "{{count}} lights turned off",
		emergencyOff: "All active lights have been turned off.",
	},
	loginPage: {
		systemReady: "Ready to sign in",
		title: "Sign in",
		description: "Sign in to manage building lights and facilities.",
		email: "Email address",
		emailPlaceholder: "you@example.com",
		password: "Password",
		passwordPlaceholder: "Enter your password",
		continue: "Continue",
		accessNote: "For building staff only.",
		console: "BUILDING MANAGEMENT",
		authUnavailable: "Sign-in is not available yet.",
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
		buildingSystems: "FASILITAS GEDUNG",
		overview: "Ringkasan",
		lightingPower: "Pencahayaan & Daya",
		deviceNodes: "Daftar Perangkat",
		commandPalette: "Panel perintah",
		soon: "SEGERA",
		expandNavigation: "Buka navigasi",
		collapseNavigation: "Tutup navigasi",
		mobileNavigation: "Navigasi seluler",
		closeMobileNavigation: "Tutup navigasi",
		brandHome: "Beranda sistem gedung GardaVolt",
	},
	systems: {
		lighting: "Pencahayaan & Daya",
		hvac: "Pengatur Suhu",
		cctv: "Keamanan Kamera",
		access: "Akses Pintu",
	},
	categories: {
		lighting: "Pencahayaan",
		hvac: "Pengatur Suhu",
		cctv: "Kamera",
		access: "Akses Pintu",
	},
	topbar: {
		selectedFloor: "Lantai terpilih",
		quickCommand: "Perintah cepat",
		ctrlK: "Ctrl K",
		emergencyMasterOff: "Matikan Semua Sistem",
		emergencyShort: "Matikan",
		brokerOnline: "Sistem Terhubung",
		brokerOffline: "Sistem Terputus",
		brokerCompactOnline: "TERHUBUNG",
		brokerCompactOffline: "TERPUTUS",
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
		subtitle: "Status langsung dan kontrol operasional GardaVolt.",
		activeLights: "Lampu Aktif",
		activeLightsDetail: "Sedang menyala",
		totalPower: "Total Daya",
		totalPowerDetail: "Pemakaian listrik saat ini",
		onlineNodes: "Perangkat Terhubung",
		onlineNodesDetail: "Siap dikendalikan",
		activeSubsystems: "Sistem Aktif",
		activeSubsystemsDetail: "Dari 4 fasilitas gedung",
		systemsOverview: "KONTROL FASILITAS GEDUNG",
		systemsOverviewDetail:
			"Pantau seluruh fasilitas gedung dan kendalikan pencahayaan aktif secara langsung.",
		systemActive: "Aktif",
		systemPhaseTwo: "Tahap 2",
		securityMonitoring: "Pemantauan keamanan",
		cameraPreview: "Tampilan kamera langsung segera hadir.",
		cameras: "KAMERA",
		noCameras: "Kamera belum tersedia.",
	},
	floorSections: {
		nodeCount: "{{count}} LAMPU",
		deviceCount: "{{count}} PERANGKAT",
	},
	reconciliation: {
		lastReconciled: "Diperbarui {{time}} lalu",
		waiting: "Menunggu pembaruan pertama",
	},
	lightingPage: {
		title: "Pencahayaan & Daya",
		subtitle: "Atur lampu di seluruh lantai dan ruangan.",
		nodes: "Lampu",
		devices: "LAMPU",
	},
	nodesPage: {
		title: "Daftar Perangkat",
		subtitle: "Daftar perangkat gedung beserta status terbarunya.",
		node: "Perangkat",
		assignment: "Area",
		system: "Fungsi",
		status: "Status",
		lastHeartbeat: "Pembaruan terakhir",
		lightingRelay: "Pencahayaan",
		floor: "Lantai",
		notConnected: "Tidak terhubung",
	},
	devices: {
		online: "ONLINE",
		offline: "OFFLINE",
		syncing: "MENYINKRONKAN",
		phase2: "FASE 2",
		soon: "SEGERA",
		synchronizing: "Memperbarui",
		module: "modul",
		details: "Detail",
		empty: "Tidak ada perangkat di lantai dan area ini.",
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
		"hvac-l1": "Pengatur suhu lantai 1",
		"hvac-l2": "Pengatur suhu lantai 2",
		"access-lobby": "Akses pintu lobi",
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
		title: "Kontrol Area",
		count: "{{count}} lampu terpilih",
		deviceCount: "{{count}} perangkat terpilih",
		select: "Pilih area",
		all: "Semua area",
		turnAllOn: "Nyalakan semua",
		turnAllOff: "Matikan semua",
	},
	cctv: {
		noSignal: "TIDAK ADA SIARAN",
		recording: "MEREKAM",
		comingSoon: "SEGERA HADIR",
	},
	commandPalette: {
		label: "Perintah cepat gedung",
		placeholder: "Cari ruangan, perangkat, atau lantai...",
		escape: "ESC",
		noMatches: "Tidak ada perintah yang cocok.",
		floors: "LANTAI",
		lightingNodes: "LAMPU",
		phase2Systems: "SEGERA HADIR",
		turnOff: "Matikan",
		turnOn: "Nyalakan",
	},
	comingSoon: {
		closeDialog: "Tutup dialog",
		soon: "SEGERA",
		moduleStatus: "Ketersediaan",
		rollout: "{{category}} akan tersedia pada pembaruan berikutnya.",
		understood: "Mengerti",
		notes: {
			lighting: "Kontrol pencahayaan siap digunakan.",
			hvac: "Pengatur suhu ruangan akan tersedia pada pembaruan berikutnya.",
			cctv: "Tampilan kamera langsung akan tersedia pada pembaruan berikutnya.",
			access: "Kontrol akses pintu akan tersedia pada pembaruan berikutnya.",
		},
	},
	notifications: {
		nodeOffline: "Lampu di {{roomName}} sedang offline. Tidak ada perubahan.",
		nodeOn: "{{roomName}} dinyalakan",
		nodeOff: "{{roomName}} dimatikan",
		masterOff: "{{count}} lampu dimatikan",
		emergencyOff: "Semua lampu aktif telah dimatikan.",
	},
	loginPage: {
		systemReady: "Siap masuk",
		title: "Masuk",
		description: "Masuk untuk mengelola lampu dan fasilitas gedung.",
		email: "Alamat email",
		emailPlaceholder: "anda@contoh.com",
		password: "Kata sandi",
		passwordPlaceholder: "Masukkan kata sandi",
		continue: "Lanjutkan",
		accessNote: "Khusus untuk petugas gedung.",
		console: "MANAJEMEN GEDUNG",
		authUnavailable: "Fitur masuk belum tersedia.",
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
