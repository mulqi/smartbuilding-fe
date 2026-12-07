export const marketingAdvantages = [
	{ title: "Kendali langsung melalui dashboard web", description: "Pantau dan atur status perangkat gedung melalui peramban tanpa aplikasi ponsel terpisah. Pembaruan bergantung pada koneksi layanan dan perangkat." },
	{ title: "Keselarasan saklar fisik dan dashboard", description: "Status dari kendali manual dan dashboard dapat ditampilkan bersama. Perilaku saklar dan kesesuaian status bergantung pada firmware serta pemasangan di lokasi." },
	{ title: "Arsitektur terstruktur dan modular", description: "Antarmuka web smartbuilding-fe terpisah dari layanan backend/API dan konektivitas perangkat, dengan node ESP32 serta relay di panel." },
	{ title: "Pengembangan bertahap", description: "Fokus awal pada kendali pencahayaan, dengan struktur yang dapat dikembangkan untuk modul gedung berikutnya sesuai kebutuhan dan kesiapan integrasi." },
	{ title: "Operasi yang mengutamakan keselamatan", description: "Informasi status perangkat membantu operator memahami kondisi sistem. Pemasangan dan konfigurasi panel harus mengikuti standar keselamatan kelistrikan." },
] as const;

export const marketingFaqs = [
	{ question: "Apa itu GardaVolt (Garda Volt)?", answer: "GardaVolt, yang juga ditulis Garda Volt, adalah Sistem Manajemen Gedung IoT (BMS) dengan node ESP32 dan dashboard web untuk kendali pencahayaan serta pemantauan fasilitas secara langsung." },
	{ question: "Bagaimana dashboard GardaVolt terhubung ke node ESP32?", answer: "Dashboard web terhubung melalui layanan backend/API. Layanan ini menangani konektivitas perangkat dan pembaruan status. Protokol, perantara pesan, dan susunan koneksi mengikuti konfigurasi penerapan." },
	{ question: "Apakah saklar fisik tetap dapat digunakan?", answer: "Keselarasan status saklar fisik dan dashboard bergantung pada pengawatan, firmware ESP32, dan integrasi backend yang terpasang. Perilakunya perlu diperiksa di setiap lokasi." },
	{ question: "Apa fokus awal GardaVolt?", answer: "Fokus awal GardaVolt adalah kendali pencahayaan dan pemantauan status perangkat. Modul gedung lain dapat dikembangkan bertahap setelah kebutuhan dan integrasinya ditetapkan." },
	{ question: "Apakah dashboard membutuhkan aplikasi khusus?", answer: "Dashboard GardaVolt dapat dibuka melalui peramban web, sehingga operator tidak memerlukan aplikasi ponsel terpisah untuk menggunakannya." },
] as const;
