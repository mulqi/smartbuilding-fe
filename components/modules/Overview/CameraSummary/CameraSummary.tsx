"use client";

import type { CameraSummaryProps } from "./CameraSummary.interface";
import { PanelCard } from "@/components/core";
import { useFilteredDevices } from "@/hooks";
import { TRANSLATIONS } from "@/lib";
import { CctvPreviewCard } from "../../Cctv";

export function CameraSummary({ locale }: CameraSummaryProps) {
	const cameras = useFilteredDevices("cctv");
	const t = TRANSLATIONS[locale];

	return (
		<section className="space-y-4">
			<div className="flex items-end justify-between gap-4">
				<div>
					<h2 className="text-sm font-medium uppercase tracking-wider text-text-secondary">
						{t.overview.securityMonitoring}
					</h2>
					<p className="mt-1 text-xs text-text-muted">
						{t.overview.cameraPreview}
					</p>
				</div>
				<span className="font-telemetry text-[10px] text-text-muted">
					{cameras.length.toString().padStart(2, "0")} {t.overview.cameras}
				</span>
			</div>
			{cameras.length ? (
				<div className="grid grid-cols-1 gap-4 md:grid-cols-2">
					{cameras.map(
						(camera) =>
							camera.category === "cctv" && (
								<CctvPreviewCard key={camera.id} device={camera} />
							),
					)}
				</div>
			) : (
				<PanelCard>
					<p className="text-sm text-text-muted">{t.overview.noCameras}</p>
				</PanelCard>
			)}
		</section>
	);
}
