import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { marketingFeatures } from "@/lib";
import type { FeaturesGridProps } from "./FeaturesGrid.interface";

export function FeaturesGrid({ expanded = false }: FeaturesGridProps) {
	const Heading = expanded ? "h1" : "h2";
	const Subheading = expanded ? "h2" : "h3";
	const items = expanded ? marketingFeatures : marketingFeatures.slice(0, 3);
	return (
		<section className="gv-section">
			<div className="gv-wrap gv-block gv-split">
				<div>
					<p className="gv-label">Fitur dasbor</p>
					<Heading>
						{expanded
							? "Fitur manajemen gedung GardaVolt"
							: "Satu gedung, beragam jam operasi."}
					</Heading>
					<p className="gv-intro">
						{expanded
							? "Telusuri pemakaian listrik dari tingkat gedung hingga lantai, periksa kondisi area, dan atur rutinitas sesuai jam operasional setempat."
							: "Saat sebagian lantai tutup lebih awal, Anda bisa menyesuaikan jadwal area tersebut sambil menjaga area lain tetap beroperasi."}
					</p>
					<Image
						src="/images/overview/office.webp"
						alt="Ilustrasi area kerja dengan penerangan di dekat meja"
						width={1600}
						height={900}
						sizes="(min-width: 900px) 40vw, 100vw"
						className="mt-7 aspect-video w-full rounded-2xl object-cover"
					/>
				</div>
				<div>
					{items.map((item) => (
						<article key={item.title} className="gv-feature" data-aos="fade-up">
							<Subheading>{item.title}</Subheading>
							<p>{item.text}</p>
						</article>
					))}
					<Link className="gv-link mt-6" href={expanded ? "/architecture" : "/features"}>
						{expanded ? "Sesuaikan dengan gedung Anda" : "Lihat semua fitur"}{" "}
						<ArrowRight size={16} />
					</Link>
				</div>
			</div>
			{expanded && (
				<div className="gv-wrap gv-readings" data-aos="fade-up">
					<h2>Membaca pemakaian listrik</h2>
					<p>
						Di Ringkasan, daya (W) menunjukkan beban saat ini. Energi (kWh) menunjukkan jumlah listrik yang
						dipakai selama periode tertentu. Tren arus (A) muncul saat datanya tersedia.
					</p>
					<p>
						Tegangan (V), frekuensi (Hz), dan faktor daya (PF) memerlukan dukungan pengukuran tambahan.
						Tanda “–” berarti data belum tersedia, sedangkan “≈” menandai perkiraan.
					</p>
				</div>
			)}
		</section>
	);
}
