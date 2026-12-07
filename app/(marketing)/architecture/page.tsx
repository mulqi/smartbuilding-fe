import type { Metadata } from "next";
import Link from "next/link";
import { Footer, Navbar } from "@/components/landing";

export const metadata: Metadata = {
	title: "Arsitektur",
	description: "Pelajari pembagian peran dashboard Next.js GardaVolt, layanan backend/API dan konektivitas perangkat, serta node relay ESP32.",
};

const layers = [
	{ title: "Dashboard web · Next.js", text: "Aplikasi smartbuilding-fe menampilkan antarmuka operator untuk kendali pencahayaan, pengelompokan gedung, dan status perangkat. Antarmuka ini terpisah dari lingkungan operasional yang memerlukan autentikasi." },
	{ title: "Layanan backend · API dan konektivitas", text: "Layanan backend menerima operasi dari dashboard, mengatur integrasi perangkat, dan menyediakan pembaruan status. Rincian API dan komunikasi langsung mengikuti konfigurasi penerapan." },
	{ title: "Perangkat tepi · ESP32 dan relay", text: "Node ESP32 menghubungkan operasi perangkat lunak dengan perangkat relay di panel listrik. Kapasitas relay, pengawatan, perilaku firmware, dan hubungan dengan saklar lokal harus diperiksa untuk lokasi yang bersangkutan." },
];

export default function ArchitecturePage() {
	return (
		<>
			<Navbar />
			<main className="mx-auto min-h-screen w-[min(1000px,calc(100%-32px))] pt-32 pb-20">
				<p className="font-mono text-xs uppercase tracking-widest text-cyan-400">Arsitektur sistem</p>
				<h1 className="mt-4 max-w-3xl text-4xl font-semibold text-white md:text-6xl">Alur yang jelas dari dashboard ke perangkat gedung</h1>
				<p className="mt-6 max-w-2xl text-slate-300">GardaVolt (Garda Volt) menggunakan arsitektur berlapis untuk Sistem Manajemen Gedung IoT. Setiap lapisan memiliki peran tersendiri, sedangkan perilaku di lokasi bergantung pada backend dan perangkat yang digunakan.</p>
				<ol className="mt-12 space-y-4">
					{layers.map((layer, index) => (
						<li key={layer.title} className="grid gap-5 rounded-xl border border-white/10 bg-[#0D131D] p-6 md:grid-cols-[64px_1fr]">
							<span className="font-mono text-2xl text-cyan-400">0{index + 1}</span>
							<div><h2 className="text-xl font-semibold text-white">{layer.title}</h2><p className="mt-3 text-sm leading-7 text-slate-400">{layer.text}</p></div>
						</li>
					))}
				</ol>
				<section className="mt-10">
					<h2 className="text-xl font-semibold text-white">Gambaran alur</h2>
					<p className="mt-3 rounded-lg border border-white/10 bg-[#090D13] p-5 font-mono text-sm leading-8 text-cyan-200">Operator → Dashboard web → Backend/API → Integrasi perangkat → Node ESP32 → Kanal relay</p>
					<p className="mt-3 text-xs text-slate-500">Gambaran ini menjelaskan peran tiap lapisan, bukan memastikan penggunaan perantara pesan atau firmware tertentu.</p>
				</section>
				<Link className="mt-8 inline-flex rounded-full bg-cyan-300 px-5 py-3 text-sm font-semibold text-slate-950 no-underline" href="/features">Lihat fitur platform</Link>
			</main>
			<Footer />
		</>
	);
}
