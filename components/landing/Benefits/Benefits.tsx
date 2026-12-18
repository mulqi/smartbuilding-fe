import { Activity, CalendarClock, MapPinned } from "lucide-react";

const benefits = [
	{
		icon: Activity,
		title: "Kenali pemborosan energi",
		text: "Jika beban listrik tetap tinggi setelah gedung tutup, bandingkan tren daya dan pemakaian per lantai untuk menentukan prioritas pemeriksaan.",
	},
	{
		icon: MapPinned,
		title: "Kurangi pemeriksaan manual",
		text: "Lihat status fasilitas dari dasbor sebelum berkeliling. Tim bisa langsung menuju area yang perlu diperiksa.",
	},
	{
		icon: CalendarClock,
		title: "Jaga rutinitas tiap area",
		text: "Jadwal otomatis menjaga jam operasi tetap konsisten, sekalipun lobi, ruang kerja, dan lantai lain mulai beraktivitas pada waktu berbeda.",
	},
];

export function Benefits() {
	return (
		<section className="gv-wrap gv-benefits" data-aos="fade-up">
			<h2>Mengapa memakai BMS?</h2>
			<ul>
				{benefits.map(({ icon: Icon, title, text }) => (
					<li key={title}>
						<Icon size={18} strokeWidth={1.75} aria-hidden />
						<h3>{title}</h3>
						<p>{text}</p>
					</li>
				))}
			</ul>
		</section>
	);
}
