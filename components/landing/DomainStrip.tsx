import Image from "next/image";
import { Reveal } from "./MotionPrimitives";

const domains = [
	{ name: "Pencahayaan", code: "PENCAHAYAAN · TAHAP AWAL", active: true },
	{ name: "Pemantauan perangkat", code: "STATUS · DASHBOARD", active: true },
	{ name: "Otomasi HVAC", code: "RENCANA PENGEMBANGAN", active: false },
	{ name: "Keamanan fasilitas", code: "RENCANA PENGEMBANGAN", active: false },
];

export function DomainStrip() {
	return (
		<section
			className="relative overflow-hidden border-b border-white/8 bg-[#060A10] py-20 md:py-28"
			aria-labelledby="domains-title"
		>
			<div className="mx-auto grid w-[min(1180px,calc(100%-32px))] grid-cols-1 items-center gap-12 md:w-[min(1180px,calc(100%-48px))] lg:grid-cols-12 lg:gap-14">
				{/* Left: Architectural Visual Card with Teal Accent Frame */}
				<Reveal className="relative lg:col-span-6">
					<div className="relative overflow-hidden rounded-2xl border border-white/10 bg-[#0B121D] shadow-[0_24px_60px_rgba(0,0,0,0.5)]">
						<div className="relative h-[340px] w-full sm:h-[400px]">
							<Image src="/images/hero-building.jpg" alt="" fill sizes="(min-width: 1024px) 50vw, 100vw" quality={65} className="object-cover object-center" />
							<div className="absolute inset-0 bg-linear-to-b from-[rgba(6,10,16,0.15)] to-[rgba(6,10,16,0.85)]" aria-hidden="true" />
						</div>
						{/* Subtle Bottom Status Overlay */}
						<div className="absolute inset-x-4 bottom-4 flex items-center justify-between rounded-xl border border-white/10 bg-[#070C14]/85 px-4 py-3 backdrop-blur-md">
							<div>
								<p className="font-mono text-[10px] tracking-wider text-cyan-400 uppercase">
									SUSUNAN BEBERAPA LANTAI
								</p>
								<p className="mt-0.5 text-xs font-semibold text-slate-100">
									Bawah tanah · Lobi · Lantai 1–N · Atap
								</p>
							</div>
							<span className="rounded-full border border-emerald-400/30 bg-emerald-400/10 px-2.5 py-1 font-mono text-[10px] font-semibold text-emerald-300">
								ESP32 NODES
							</span>
						</div>
					</div>
					{/* Decorative Corner Arc matching Dribbble reference */}
					<div
						className="pointer-events-none absolute -right-5 -bottom-5 -z-10 h-32 w-32 rounded-br-3xl border-r-4 border-b-4 border-cyan-500/30"
						aria-hidden="true"
					/>
				</Reveal>

				{/* Right: Editorial Copy & Domain Matrix */}
				<Reveal className="lg:col-span-6" delay={0.1}>
					<div className="inline-flex items-center gap-3 font-mono text-[11px] font-bold tracking-[0.16em] text-cyan-400 uppercase">
						<span className="h-px w-7 bg-cyan-400" />
						<span>Jelajahi Sistem</span>
					</div>

					<h2
						id="domains-title"
						className="mt-4 text-[clamp(30px,3.8vw,44px)] font-semibold leading-[1.15] tracking-[-0.03em] text-white"
					>
						Satu Tampilan Terpadu{" "}
						<span className="relative inline-block text-cyan-300">
							untuk Setiap Area
							<svg
								className="pointer-events-none absolute -bottom-2 left-0 h-2.5 w-full text-cyan-400"
								viewBox="0 0 240 12"
								fill="none"
								preserveAspectRatio="none"
								aria-hidden="true"
							>
								<path
									d="M2 9.5C68 3 168 2.5 238 8.5"
									stroke="currentColor"
									strokeWidth="2.8"
									strokeLinecap="round"
								/>
							</svg>
						</span>
					</h2>

					<p className="mt-5 text-sm leading-[1.75] text-slate-400">
						Mulai dari kendali pencahayaan dan pemantauan status perangkat. Modul lain dapat direncanakan bertahap setelah kebutuhan serta integrasinya dipastikan.
					</p>

					<div
						className="mt-7 grid grid-cols-1 gap-3 sm:grid-cols-2"
						aria-label="Modul sistem GardaVolt"
					>
						{domains.map((domain) => (
							<div
								key={domain.name}
								className="flex items-start gap-3 rounded-xl border border-white/8 bg-[#0B111A] p-4 transition-colors hover:border-cyan-400/30"
							>
								<span
									className={`mt-1.5 h-2 w-2 flex-none rounded-full ${
										domain.active
											? "bg-cyan-400 shadow-[0_0_10px_rgba(34,211,238,0.6)]"
											: "bg-amber-400"
									}`}
								/>
								<div>
									<p className="text-xs font-bold text-slate-100">
										{domain.name}
									</p>
									<code className="mt-1 block font-mono text-[10px] tracking-wider text-slate-400">
										{domain.code}
									</code>
								</div>
							</div>
						))}
					</div>
				</Reveal>
			</div>
		</section>
	);
}
