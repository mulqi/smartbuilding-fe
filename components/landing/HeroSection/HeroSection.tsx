import Link from "next/link";
import Image from "next/image";
import { ArrowRight } from "lucide-react";
import { HeroTelemetryPreview } from "../HeroTelemetryPreview";
export function HeroSection() {
	return (
		<section className="gv-wrap gv-hero">
			<div>
				<p className="gv-label">GardaVolt BMS</p>
				<h1>
					Kelola lampu dan <em>pantau listrik</em> gedung.
				</h1>
				<p className="gv-intro">
					GardaVolt adalah sistem manajemen gedung berbasis web. Periksa lampu yang masih
					menyala di tiap lantai, atur jam nyalanya, dan lihat pemakaian listrik selama 24 jam.
				</p>
				<div className="mt-8 flex flex-wrap items-center gap-6">
					<Link className="gv-button" href="/features">
						Jelajahi fitur <ArrowRight size={16} />
					</Link>
					<Link className="gv-link" href="/architecture">
						Cara kerja sistem
					</Link>
				</div>
			</div>
			<div className="gv-scene">
				<Image
					src="/images/overview/building.webp"
					width={1600}
					height={900}
					sizes="(min-width: 960px) 52vw, 100vw"
					alt="Ilustrasi gedung kantor bertingkat"
					preload
				/>
				<HeroTelemetryPreview />
			</div>
		</section>
	);
}
