import Link from "next/link";
import Image from "next/image";
import { ArrowRight } from "lucide-react";
import { HeroTelemetryPreview } from "../HeroTelemetryPreview";
export function HeroSection() {
	return (
		<section className="gv-wrap gv-hero">
			<div>
				<p className="gv-label">GardaVolt · Building Management System</p>
				<h1>
					Kelola seluruh gedung dari <em>satu dasbor.</em>
				</h1>
				<p className="gv-intro">
					GardaVolt menyatukan pemantauan energi, kontrol area, dan penjadwalan otomatis.
					Sesuaikan modul dengan kegiatan di setiap lokasi, dari satu lantai hingga jaringan
					cabang.
				</p>
				<div className="mt-8 flex flex-wrap items-center gap-6">
					<Link className="gv-button" href="/features">
						Jelajahi fitur <ArrowRight size={16} />
					</Link>
					<Link className="gv-link" href="/architecture">
						Sesuaikan modul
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
