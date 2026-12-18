import Link from "next/link";
import { ArrowRight, Building2, MapPin, CalendarClock } from "lucide-react";
import { customizationExamples } from "@/lib";
import type { DomainStripProps } from "./DomainStrip.interface";

const scope = [
	{
		icon: MapPin,
		title: "Lokasi dan area",
		text: "Sebutkan gedung, lantai, dan ruangan yang perlu dipantau. Tandai area yang juga perlu dikendalikan.",
	},
	{
		icon: Building2,
		title: "Kebutuhan informasi",
		text: "Tentukan informasi yang perlu dilihat setiap hari, seperti tren daya, status fasilitas, atau ringkasan pemakaian per lokasi.",
	},
	{
		icon: CalendarClock,
		title: "Jadwal per fasilitas",
		text: "Catat hari dan jam operasi tiap area, termasuk perubahan saat libur. Sebutkan perangkat yang perlu mengikuti jadwal bersama dan yang perlu diatur terpisah.",
	},
];

export function DomainStrip({ expanded = false }: DomainStripProps) {
	return (
		<>
			{expanded && (
				<section className="gv-wrap gv-block gv-split">
					<div>
						<p className="gv-label">Penyesuaian GardaVolt BMS</p>
						<h1>
							Apa yang perlu Anda <em>kelola di gedung?</em>
						</h1>
						<p className="gv-intro">
							Mulai dari kegiatan yang paling menyita waktu tim. Gunakan tiga poin ini untuk
							menyusun permintaan modul dan menentukan cakupan kontrol bersama tim GardaVolt.
						</p>
					</div>
					<ul>
						{scope.map(({ icon: Icon, title, text }) => (
							<li className="gv-feature" data-aos="fade-up" key={title}>
								<h2 className="flex items-center gap-3">
									<Icon
										size={18}
										strokeWidth={1.75}
										className="shrink-0 text-teal-700"
										aria-hidden
									/>
									{title}
								</h2>
								<p>{text}</p>
							</li>
						))}
					</ul>
				</section>
			)}
			<section className="gv-custom" id="penyesuaian">
				<div className="gv-wrap gv-block gv-split">
					<div>
						<p className="gv-label">Penyesuaian modul</p>
						<h2>Apa yang berbeda di gedung Anda?</h2>
						<p className="gv-intro">
							Ajukan modul untuk kebutuhan khusus, mulai dari pola jadwal hingga laporan
							energi. Tim GardaVolt meninjau kelayakan dan menyepakati cakupan dengan Anda
							sebelum pengembangan.
						</p>
						<Link className="gv-link mt-6" href={expanded ? "/features" : "/architecture"}>
							{expanded ? "Lihat fitur yang tersedia" : "Susun kebutuhan gedung Anda"}{" "}
							<ArrowRight size={16} />
						</Link>
					</div>
					<div>
						{customizationExamples.map(({ title, text }) => (
							<article className="gv-feature" data-aos="fade-up" key={title}>
								<h3>{title}</h3>
								<p>{text}</p>
							</article>
						))}
					</div>
				</div>
			</section>
		</>
	);
}
