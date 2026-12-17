export const siteUrl = "https://gardavolt.tech";
export const publicPages = {
	"/": {
		label: "Beranda",
		title: "GardaVolt BMS | Kontrol Lampu dan Pemantauan Listrik Gedung",
		description:
			"GardaVolt BMS adalah sistem manajemen gedung berbasis web untuk mengontrol lampu per area, memantau pemakaian listrik, dan mengatur jadwal otomatis.",
	},
	"/features": {
		label: "Fitur",
		title: "Fitur GardaVolt BMS | Lampu, Jadwal, Gedung dan Pengguna",
		description:
			"Pelajari cara operator memeriksa daya per lantai, mengendalikan lampu per area, dan membuat jadwal serta cara admin mengelola gedung dan pengguna.",
	},
	"/architecture": {
		label: "Cara kerja",
		title: "Cara Kerja GardaVolt BMS | ESP32 dan Sensor PZEM",
		description:
			"Ikuti alur kendali lampu dari dasbor ke modul ESP32 dan pelajari bagaimana data sensor PZEM digunakan untuk memantau listrik gedung.",
	},
} as const;

export const marketingFeatures = [
	{
		title: "Ringkasan",
		text: "Bandingkan daya antarlantai, lihat energi selama 24 jam, dan periksa tren daya serta arus saat datanya tersedia. Tanda ≈ menunjukkan nilai perkiraan.",
	},
	{
		title: "Pencahayaan & Daya",
		text: "Cari nama lampu atau ruangan. Pilih lantai dan area, lalu periksa jumlah titik yang terdampak sebelum menyalakan atau mematikan lampu sekaligus.",
	},
	{
		title: "Jadwal Otomatis",
		text: "Pilih lampu atau area, hari, jam nyala, dan jam mati sesuai zona waktu gedung. Jeda jadwal saat kantor libur dan aktifkan lagi ketika kegiatan dimulai.",
	},
	{
		title: "Daftar Perangkat",
		text: "Periksa koneksi dan waktu pembaruan terakhir. Detail perangkat menunjukkan modul teknisi dan kanal yang terhubung ke lampu.",
	},
	{
		title: "Gedung",
		text: "Admin Garda dapat mendaftarkan gedung, menentukan zona waktu, menyusun daftar lantai, dan berpindah gedung dari dasbor.",
	},
	{
		title: "Pengguna",
		text: "Admin mengatur akun dan peran pengguna sesuai kewenangannya. Operator mengelola kegiatan harian di gedung yang ditugaskan.",
	},
] as const;
export const electricityUnits = [
	["W", "Daya aktif", "Besar daya yang sedang dipakai."],
	["kWh", "Energi", "Akumulasi pemakaian listrik selama periode tertentu."],
	["V", "Tegangan", "Beda potensial listrik pada rangkaian."],
	["A", "Arus", "Besarnya arus listrik yang mengalir."],
	["Hz", "Frekuensi", "Jumlah siklus listrik bolak-balik per detik."],
	["PF", "Faktor daya", "Perbandingan daya aktif dengan daya semu."],
] as const;
export const marketingFaqs = [
	{ question: "Apa itu GardaVolt BMS?", answer: publicPages["/"].description },
	{
		question: "Bisakah saya mematikan lampu di satu area saja?",
		answer:
			"Bisa. Buka Pencahayaan & Daya, pilih lantai dan area, lalu periksa cakupan dan jumlah lampu yang terhubung sebelum mengonfirmasi.",
	},
	{
		question: "Mengapa ada tanda ≈ pada nilai daya?",
		answer:
			"Saat pembacaan daya lampu yang menyala belum tersedia, dasbor dapat memakai daya nominal yang tercatat untuk memperkirakan pemakaian.",
	},
	{
		question: "Apakah pembacaan listrik diperbarui secara langsung?",
		answer:
			"Dasbor menerima pembaruan langsung dari perangkat yang terhubung melalui layanan GardaVolt. Ketersediaan setiap parameter bergantung pada sensor, firmware, dan data yang dikirim oleh layanan.",
	},
	{
		question: "Apa yang terjadi saat jadwal dijeda?",
		answer:
			"Jadwal yang dijeda berhenti mengirim perintah. Aktifkan kembali jadwal untuk menjalankan aturan pada waktu yang ditentukan.",
	},
	{
		question: "Siapa yang dapat membuka dasbor?",
		answer:
			"Pengguna dengan akun GardaVolt dapat masuk melalui peramban. Peran dan penugasan gedung menentukan menu serta tindakan yang tersedia.",
	},
] as const;
