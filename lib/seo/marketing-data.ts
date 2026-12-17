export const siteUrl = "https://gardavolt.tech";

export const publicPages = {
	"/": {
		label: "Beranda",
		title: "GardaVolt BMS | Sistem Manajemen Gedung Sesuai Kebutuhan",
		description:
			"GardaVolt adalah Building Management System (BMS) untuk memantau energi dan mengelola operasional gedung. Pilih modul dan cakupan kontrol sesuai kebutuhan Anda.",
	},
	"/features": {
		label: "Fitur",
		title: "Fitur GardaVolt BMS | Energi, Kontrol Area dan Jadwal",
		description:
			"Pantau tren daya dan pemakaian listrik, kendalikan pencahayaan per area, atur jadwal otomatis, serta kelola gedung, lantai, dan akses tim dari satu dasbor.",
	},
	"/architecture": {
		label: "Penyesuaian",
		title: "Penyesuaian GardaVolt BMS untuk Gedung Anda",
		description:
			"Tentukan lokasi, area kendali, jadwal, dan peran tim. Pelajari cara merumuskan kebutuhan modul tambahan untuk penerapan GardaVolt BMS di gedung Anda.",
	},
} as const;

export const marketingFeatures = [
	{
		title: "Kenali pola pemakaian listrik",
		text: "Lihat tren daya dan energi yang terpakai selama 24 jam. Bandingkan daya antarlantai untuk menemukan area yang perlu diperiksa setelah jam kerja.",
	},
	{
		title: "Kendalikan pencahayaan per area",
		text: "Pilih satu ruangan atau satu lantai. Periksa jumlah lampu yang akan terpengaruh sebelum mengonfirmasi tindakan, lalu lihat status terbarunya.",
	},
	{
		title: "Jadwalkan rutinitas harian",
		text: "Atur hari serta jam nyala dan mati lampu sesuai kegiatan tiap area. Saat jam operasional berubah, tim bisa mengubah atau menjeda jadwal.",
	},
	{
		title: "Kelola beberapa gedung",
		text: "Admin Garda dapat mendaftarkan lokasi, menyusun daftar lantai, dan memilih zona waktu tiap gedung. Berpindah lokasi cukup dari dasbor yang sama.",
	},
	{
		title: "Bagi tanggung jawab tim",
		text: "Admin mengatur akun dan peran pengguna. Setiap operator dapat memantau dan mengendalikan area di gedung yang menjadi tanggung jawabnya.",
	},
	{
		title: "Temukan titik yang perlu diperiksa",
		text: "Cari perangkat berdasarkan nama atau area. Status koneksi dan waktu pembaruan terakhir membantu tim menentukan lokasi yang perlu ditinjau.",
	},
] as const;

export const customizationExamples = [
	{
		title: "Perkantoran",
		text: "Atur pencahayaan ruang kerja mengikuti jam kantor, sementara lobi tetap menyala hingga petugas terakhir pulang.",
	},
	{
		title: "Gedung dengan beberapa penyewa",
		text: "Petakan lantai dan ruang bersama. Ajukan pembagian akses per penyewa jika setiap tim perlu mengelola area tersendiri.",
	},
	{
		title: "Jaringan cabang",
		text: "Kelola lokasi dengan zona waktu berbeda. Jika kantor pusat perlu membandingkan pemakaian antarcabang, ajukan modul laporan gabungan.",
	},
] as const;

export const marketingFaqs = [
	{ question: "Apa itu GardaVolt BMS?", answer: publicPages["/"].description },
	{
		question: "Bisakah saya meminta modul khusus?",
		answer:
			"Bisa. Jelaskan kegiatan yang ingin dipantau, area yang perlu dikendalikan, dan siapa yang akan menggunakannya. Kelayakan dan cakupan modul tambahan ditinjau bersama sebelum penerapan.",
	},
	{
		question: "Apakah satu dasbor bisa mengelola beberapa gedung?",
		answer:
			"Bisa. Admin Garda dapat berpindah gedung, mengatur lantai, dan menentukan zona waktu tiap lokasi. Operator bekerja di gedung yang ditugaskan kepadanya.",
	},
	{
		question: "Bagaimana cara memantau penggunaan listrik?",
		answer:
			"Buka Ringkasan untuk melihat daya saat ini dalam watt (W), pemakaian energi dalam kilowatt-jam (kWh), dan tren daya. Tanda ≈ menunjukkan nilai perkiraan.",
	},
	{
		question: "Apakah setiap area bisa punya jadwal berbeda?",
		answer:
			"Bisa. Tentukan lampu atau area, hari, dan jam operasionalnya. Misalnya, lampu ruang kerja bisa mati lebih awal daripada lampu koridor.",
	},
] as const;
