export const siteUrl = "https://gardavolt.tech";

export const publicPages = {
	"/": {
		label: "Beranda",
		title: "GardaVolt BMS | Gedung Pintar Berbasis IoT",
		description:
			"GardaVolt adalah Building Management System (BMS) berbasis IoT untuk memantau energi, mengendalikan fasilitas, dan mengatur jadwal tiap area gedung dari satu dasbor.",
	},
	"/features": {
		label: "Fitur",
		title: "Fitur GardaVolt BMS | Energi, Kontrol Area, dan Jadwal Otomatis",
		description:
			"Pantau beban listrik dan tren daya, atur kendali per area, serta kelola jadwal otomatis untuk berbagai lantai dan lokasi dari satu dasbor GardaVolt.",
	},
	"/architecture": {
		label: "Penyesuaian",
		title: "Modul dan Penjadwalan Sesuai Kebutuhan | GardaVolt BMS",
		description:
			"Sesuaikan GardaVolt BMS dengan tata ruang dan jam operasional gedung. Susun permintaan modul, jadwal, dan kontrol fasilitas untuk setiap lokasi.",
	},
} as const;

export const marketingFeatures = [
	{
		title: "Pantau beban listrik",
		text: "Bandingkan daya antarlantai dan lihat tren pemakaian sepanjang hari. Saat beban tetap tinggi di luar jam kerja, Anda tahu area mana yang perlu diperiksa.",
	},
	{
		title: "Kendalikan fasilitas lintas lantai",
		text: "Pilih lokasi dan lantai, lalu periksa status fasilitas di area tujuan. Kendalikan perangkat yang terhubung melalui modul aktif dan cek hasilnya di dasbor.",
	},
	{
		title: "Atur jadwal otomatis",
		text: "Atur hari dan jam operasi per area atau kelompok perangkat yang didukung. Saat jam kerja berubah, ubah atau jeda jadwal area tersebut tanpa mengganggu lantai lain.",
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
		question: "Mengapa gedung perlu BMS?",
		answer:
			"BMS membantu tim menemukan beban listrik di luar jam kerja, mengurangi pemeriksaan manual, dan menjalankan jadwal secara konsisten. Pemilik gedung dapat memakai tren energi untuk menentukan prioritas perbaikan.",
	},
	{
		question: "Bisakah saya meminta modul khusus?",
		answer:
			"Bisa. Sampaikan kegiatan yang ingin diotomatisasi, cakupan area, dan hasil yang diharapkan. Kelayakan, fungsi, dan lingkup penerapan ditinjau bersama sebelum pengembangan.",
	},
	{
		question: "Apakah jadwal tiap area bisa berbeda?",
		answer:
			"Bisa. Pilih hari dan jam setempat untuk setiap area pada modul aktif. Jika perangkat atau pola jadwal yang dibutuhkan belum didukung, ajukan penyesuaian untuk ditinjau bersama tim GardaVolt.",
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
