export const marketingAdvantages = [
	{ title: "Kendali real-time dari web dashboard", description: "Pantau dan atur status perangkat gedung melalui browser tanpa aplikasi native terpisah. Pembaruan langsung bergantung pada konektivitas layanan dan perangkat." },
	{ title: "Sinkronisasi saklar fisik dan dashboard", description: "Integrasi status dari kontrol manual dan dashboard dapat ditampilkan bersama. Perilaku saklar dan rekonsiliasi akhir mengikuti implementasi firmware serta instalasi di lokasi." },
	{ title: "Arsitektur terstruktur dan modular", description: "Antarmuka smartbuilding-fe terpisah dari layanan backend/API dan konektivitas perangkat, dengan node ESP32 serta relay pada panel." },
	{ title: "Pengembangan bertahap", description: "Fokus awal pada kontrol pencahayaan, dengan struktur yang dapat dikembangkan untuk modul gedung berikutnya sesuai kebutuhan dan kesiapan integrasi." },
	{ title: "Operasi yang mengutamakan keselamatan", description: "Informasi status perangkat membantu operator memahami kondisi sistem. Instalasi dan konfigurasi panel harus ditangani sesuai standar keselamatan kelistrikan." },
] as const;

export const marketingFaqs = [
	{ question: "Apa itu GardaVolt (Garda Volt)?", answer: "GardaVolt, juga ditulis Garda Volt, adalah IoT Building Management System (BMS) yang menggunakan node perangkat keras ESP32 dan dashboard web untuk kontrol pencahayaan serta pemantauan fasilitas secara real-time." },
	{ question: "Bagaimana dashboard GardaVolt terhubung ke node ESP32?", answer: "Dashboard web berkomunikasi melalui layanan backend/API. Backend mengelola konektivitas perangkat dan pembaruan status; detail protokol, broker, dan topologi ditentukan oleh konfigurasi deployment." },
	{ question: "Apakah saklar fisik tetap dapat digunakan?", answer: "Sinkronisasi status antara saklar fisik dan dashboard bergantung pada wiring, firmware ESP32, dan integrasi backend yang terpasang. Perilaku tersebut perlu diverifikasi untuk setiap instalasi." },
	{ question: "Fitur apa yang menjadi fokus awal GardaVolt?", answer: "Fokus awal GardaVolt adalah kontrol pencahayaan dan pemantauan status perangkat. Modul gedung lain dapat dikembangkan bertahap setelah kebutuhan serta integrasinya ditetapkan." },
	{ question: "Apakah dashboard membutuhkan aplikasi khusus?", answer: "Dashboard GardaVolt dirancang untuk diakses melalui browser web, sehingga operator tidak memerlukan aplikasi native terpisah untuk menggunakan antarmuka web." },
] as const;
