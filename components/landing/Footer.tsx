import Image from "next/image";
import Link from "next/link";

export function Footer() {
	return (
		<footer
			className="border-t border-white/8 bg-[#090D13] pt-13 pb-6"
			id="faq"
		>
			<div className="mx-auto grid w-[min(1180px,calc(100%-32px))] grid-cols-1 gap-9 sm:grid-cols-[1.5fr_1fr_1fr] md:w-[min(1180px,calc(100%-48px))] lg:grid-cols-[1.8fr_repeat(3,1fr)]">
				<div className="flex min-w-0 flex-col items-start gap-2">
					<Link
						className="inline-flex items-center gap-2.5 text-sm font-bold tracking-[-0.035em] text-slate-50 no-underline"
						href="/"
						aria-label="Beranda GardaVolt"
					>
						<Image
							className="rounded-[7px] border border-white/8 bg-[#0D131D]"
							src="/icon.svg"
							width={30}
							height={30}
							alt=""
							unoptimized
						/>
						<span>GardaVolt</span>
					</Link>
					<p className="mt-2 max-w-67.5 text-[11px] leading-[1.7] text-slate-400">
						Pengelolaan gedung berbasis IoT untuk pencahayaan, perangkat listrik, dan pemantauan energi.
					</p>
				</div>

				<div className="flex min-w-0 flex-col items-start gap-2">
					<h2 className="mt-1 mb-2 text-[10px] font-extrabold tracking-[0.08em] text-slate-300 uppercase">
						Layanan
					</h2>
					<Link className="text-[11px] text-slate-400 no-underline transition-colors hover:text-sky-400" href="/features">
						Fitur
					</Link>
					<Link className="text-[11px] text-slate-400 no-underline transition-colors hover:text-sky-400" href="/architecture">
						Arsitektur
					</Link>
					<a
						className="text-[11px] text-slate-400 no-underline transition-colors hover:text-sky-400"
						href="#hardware"
					>
						Perangkat &amp; MQTT
					</a>
				</div>

				<div className="flex min-w-0 flex-col items-start gap-2">
					<h2 className="mt-1 mb-2 text-[10px] font-extrabold tracking-[0.08em] text-slate-300 uppercase">
						Konsol
					</h2>
					<Link
						className="text-[11px] text-slate-400 no-underline transition-colors hover:text-sky-400"
						href="/login"
					>
						Masuk
					</Link>
					<Link
						className="text-[11px] text-slate-400 no-underline transition-colors hover:text-sky-400"
						href="/login"
					>
						Buka Konsol BMS
					</Link>
				</div>

				<div className="flex min-w-0 flex-col items-start gap-2 sm:col-span-full lg:col-span-1">
					<h2 className="mt-1 mb-2 text-[10px] font-extrabold tracking-[0.08em] text-slate-300 uppercase">
						Status sistem
					</h2>
					<span className="inline-flex items-center gap-2 text-[10px] text-[#B9C5D1]">
						<span
							className="h-1.75 w-1.75 rounded-full bg-sky-400 shadow-[0_0_10px_rgba(56,189,248,0.4)]"
							aria-hidden="true"
						/>
						Integrasi API tersedia
					</span>
					<p className="mt-2 max-w-67.5 text-[11px] leading-[1.7] text-slate-400">
						Status langsung bergantung pada koneksi backend dan perangkat.
					</p>
				</div>
			</div>

			<div className="mx-auto mt-9 flex w-[min(1180px,calc(100%-32px))] justify-between gap-3 border-t border-white/8 pt-4.5 text-[9px] text-[#69798D] md:w-[min(1180px,calc(100%-48px))]">
				<span>© 2026 GardaVolt</span>
				<a className="text-[#69798D] no-underline" href="https://gardavolt.tech">gardavolt.tech</a>
			</div>
		</footer>
	);
}
