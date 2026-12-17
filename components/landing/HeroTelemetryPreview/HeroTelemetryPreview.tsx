"use client";

import { useState } from "react";
import { CalendarClock } from "lucide-react";

const examples = [
	{ area: "Lobi", floor: "Lantai dasar", days: "Setiap hari", hours: "06.00 – 22.00" },
	{ area: "Ruang kerja", floor: "Lantai 2", days: "Senin – Jumat", hours: "08.00 – 17.00" },
];

export function HeroTelemetryPreview() {
	const [selected, setSelected] = useState(examples[0]);
	return (
		<div className="gv-demo">
			<div className="flex items-center gap-2 text-sm font-bold">
				<CalendarClock size={18} strokeWidth={1.75} aria-hidden className="text-teal-700" />
				Contoh jadwal area
			</div>
			<div role="group" aria-label="Pilih contoh area" className="gv-options">
				{examples.map((item) => (
					<button
						type="button"
						key={item.area}
						aria-pressed={selected === item}
						onClick={() => setSelected(item)}
					>
						{item.area}
					</button>
				))}
			</div>
			<p
				aria-live="polite"
				aria-atomic="true"
				className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-600"
			>
				<span>
					{selected.floor}
					<strong className="block text-slate-900">{selected.days}</strong>
				</span>
				<span className="font-telemetry text-sm font-semibold text-teal-800">
					{selected.hours}
				</span>
			</p>
		</div>
	);
}
