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
						{expanded ? "Apa yang bisa dikelola di GardaVolt?" : "Saat jam kerja berakhir"}
					</Heading>
					<p className="gv-intro">
						{expanded
							? "Operator memantau dan mengendalikan lampu di gedungnya. Admin juga mengatur perangkat dan akses pengguna sesuai peran."
							: "Ruang kerja sudah kosong, tetapi lobi masih dipakai. Periksa pemakaian tiap lantai, matikan lampu di ruang kerja, lalu atur jadwal untuk hari berikutnya."}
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
						<article key={item.title} className="gv-feature">
							<Subheading>{item.title}</Subheading>
							<p>{item.text}</p>
						</article>
					))}
					<Link className="gv-link mt-6" href={expanded ? "/architecture" : "/features"}>
						{expanded ? "Cara kerja sistem" : "Lihat semua fitur"} <ArrowRight size={16} />
					</Link>
				</div>
			</div>
		</section>
	);
}
