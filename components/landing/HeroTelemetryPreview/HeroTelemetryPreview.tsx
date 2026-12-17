"use client";
import { useState } from "react";
import { Lightbulb } from "lucide-react";

export function HeroTelemetryPreview() {
	const [on, setOn] = useState(true);
	return (
		<div className="gv-demo">
			<div className="flex items-center justify-between gap-3 border-b border-slate-200 pb-3 text-xs text-slate-600">
				<strong>Contoh kontrol lampu</strong>
				<span>Lantai 1</span>
			</div>
			<div className="flex items-center gap-3 pt-3">
				<span className={on ? "gv-bulb active" : "gv-bulb"}>
					<Lightbulb size={18} />
				</span>
				<div className="flex-1 text-sm">
					<strong>Lobi utama</strong>
					<p aria-live="polite" className="text-xs text-slate-600">
						{on ? "Menyala" : "Mati"}
					</p>
				</div>
				<button
					type="button"
					role="switch"
					aria-checked={on}
					aria-label="Simulasi lampu lobi utama"
					onClick={() => setOn(!on)}
					className="gv-switch"
				>
					<span />
				</button>
			</div>
		</div>
	);
}
