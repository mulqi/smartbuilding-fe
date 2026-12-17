export const siteUrl = "https://gardavolt.tech";

export const publicPages = {
	"/": {
		label: "Beranda",
		title: "GardaVolt BMS | Sistem Manajemen Gedung Terpusat",
		description:
			"GardaVolt adalah Building Management System (BMS) untuk memantau energi, mengendalikan area, dan menjadwalkan operasional gedung sesuai kebutuhan tiap lokasi.",
	},
	"/features": {
		label: "Fitur",
		title: "Fitur GardaVolt BMS | Energi, Kontrol Area dan Jadwal",
		description:
			"Pantau beban listrik dan tren daya, atur kendali per area, serta kelola jadwal otomatis untuk berbagai lantai dan lokasi dari satu dasbor GardaVolt.",
	},
	"/architecture": {
		label: "Penyesuaian",
		title: "Modul dan Penjadwalan Sesuai Kebutuhan | GardaVolt BMS",
		description:
			"Tentukan fasilitas, area, dan jam operasional gedung Anda. Pelajari cara mengajukan modul khusus atau perluasan kontrol untuk setiap lokasi.",
	},
} as const;

export const marketingFeatures = [
	{
		title: "Pantau beban listrik",
		text: "Bandingkan daya antarlantai dan lihat tren pemakaian sepanjang hari. Saat beban tetap tinggi di luar jam kerja, Anda tahu area mana yang perlu diperiksa.",
	},
	{
		title: "Tentukan area kendali",
		text: "Pilih gedung, lantai, lalu area yang ingin dikelola. Periksa cakupan sebelum menjalankan perintah dan lihat perubahan status dari dasbor.",
	},
	{
		title: "Atur jadwal otomatis",
		text: "Tentukan hari serta jam mulai dan selesai untuk tiap area. Ubah atau jeda jadwal saat jam kerja bergeser, termasuk selama masa libur.",
	},
	{
		title: "Kelola beberapa lokasi",
		text: "Susun lantai dan area mengikuti tata ruang masing-masing gedung. Berpindah lokasi dari satu dasbor dan gunakan zona waktu setempat untuk setiap jadwal.",
	},
	{
		title: "Periksa kondisi fasilitas",
		text: "Temukan perangkat menurut lokasi, periksa status koneksinya, dan lihat kapan informasi terakhir diperbarui sebelum melakukan pengecekan di lapangan.",
	},
] as const;

export const customizationExamples = [
	{
		title: "Perkantoran",
		text: "Bedakan jadwal ruang kerja dan area bersama agar lobi tetap beroperasi saat kegiatan di lantai lain selesai.",
	},
	{
		title: "Gedung serbaguna",
		text: "Bila waktu penggunaan ruangan mengikuti agenda acara, ajukan penyesuaian jadwal berdasarkan kalender kegiatan.",
	},
	{
		title: "Jaringan cabang",
		text: "Atur jam operasional tiap lokasi sesuai zona waktunya. Untuk membandingkan pemakaian energi antarcabang, Anda dapat mengajukan laporan gabungan.",
	},
] as const;

export const marketingFaqs = [
	{ question: "Apa itu GardaVolt BMS?", answer: publicPages["/"].description },
	{
		question: "Bisakah saya meminta modul khusus?",
		answer:
			"Bisa. Sampaikan kegiatan yang ingin diotomatisasi, cakupan area, dan hasil yang diharapkan. Kelayakan, fungsi, dan lingkup penerapan ditinjau bersama sebelum pengembangan.",
	},
	{
		question: "Apakah jadwal tiap area bisa berbeda?",
		answer:
			"Bisa. Jadwal dapat diatur per area atau perangkat yang didukung, berdasarkan hari dan jam setempat. Penjadwalan tersedia untuk pencahayaan. Perluasan ke fasilitas lain dapat diajukan sesuai kebutuhan gedung.",
	},
	{
		question: "Bagaimana saya memantau listrik gedung?",
		answer:
			"Buka Ringkasan untuk membandingkan daya per lantai, melihat tren daya, dan memeriksa pemakaian energi selama 24 jam. Tanda ≈ menunjukkan nilai perkiraan.",
	},
	{
		question: "Apakah satu dasbor bisa digunakan untuk beberapa gedung?",
		answer:
			"Bisa. Pilih lokasi yang ingin ditinjau, lalu telusuri lantai dan area di dalamnya. Setiap gedung memiliki susunan lantai dan zona waktu sendiri.",
	},
] as const;
