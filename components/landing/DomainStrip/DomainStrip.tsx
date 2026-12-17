import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { electricityUnits } from "@/lib";
import type { DomainStripProps } from "./DomainStrip.interface";
const steps = [
	[
		"Pilih lampu di dasbor",
		"Setelah masuk, operator memilih lantai dan area di gedung yang ditugaskan. Dasbor mengirim permintaan ke layanan GardaVolt.",
	],
	[
		"Modul ESP32 menjalankan perintah",
		"Layanan meneruskan perintah ke modul yang terhubung. Kanal relay menentukan titik lampu yang dikendalikan.",
	],
	[
		"Periksa status yang kembali",
		"Saat menunggu konfirmasi perangkat, dasbor menampilkan status sinkronisasi. Jika koneksi terputus, periksa pembaruan terakhir di Daftar Perangkat.",
	],
];
export function DomainStrip({ expanded = false }: DomainStripProps) {
	return (
		<>
			{expanded && (
				<section className="gv-wrap gv-block gv-split">
					<div>
						<p className="gv-label">Cara kerja</p>
						<h1>Dari dasbor ke lampu gedung</h1>
						<p className="gv-intro">
							GardaVolt menghubungkan dasbor web dengan modul ESP32 untuk mengendalikan lampu
							dan menerima pembaruan status.
						</p>
					</div>
					<ol>
						{steps.map(([title, text]) => (
							<li className="gv-feature" key={title}>
								<h2>{title}</h2>
								<p>{text}</p>
							</li>
						))}
					</ol>
				</section>
			)}
			<section className="gv-meter">
				<div className="gv-wrap gv-block gv-split">
					<div>
						<p className="gv-label">Sensor PZEM</p>
						<h2>Apa arti angka di dasbor?</h2>
						<p className="gv-intro">
							Daya menunjukkan pemakaian saat ini. Energi menunjukkan jumlah listrik yang
							terpakai selama jangka waktu tertentu.
						</p>
						<p className="mt-5">
							Pada instalasi dengan sensor PZEM, modul ESP32 mengirim hasil pengukuran ke
							layanan GardaVolt. Ringkasan menampilkan daya dan energi. Grafik arus terisi saat
							layanan mengirim data arus.
						</p>
						<Link className="gv-link mt-6" href={expanded ? "/features" : "/architecture"}>
							{expanded ? "Jelajahi fitur" : "Pelajari alur perangkat"} <ArrowRight size={16} />
						</Link>
					</div>
					<dl>
						{electricityUnits.map(([unit, title, text]) => (
							<div key={unit}>
								<dt>
									<span className="font-telemetry">{unit}</span>
									{title}
								</dt>
								<dd>{text}</dd>
							</div>
						))}
					</dl>
				</div>
			</section>
		</>
	);
}
