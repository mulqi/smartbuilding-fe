"use client";

import { Plus } from "lucide-react";
import { BuildingDirectory, Button, DashboardSkeleton, PageHeader } from "@/components";
import { useBuildingManagement } from "@/hooks";

export default function BuildingsPage() {
	const model = useBuildingManagement();
	if (!model.ready) return <DashboardSkeleton />;
	const { t } = model;
	return (
		<>
			<PageHeader
				title={t.title}
				subtitle={t.subtitle}
				eyebrow={t.eyebrow}
				action={
					<Button className="admin-primary shrink-0" onClick={() => model.edit(null)}>
						<Plus size={16} strokeWidth={1.75} />
						{t.add}
					</Button>
				}
			/>
			<BuildingDirectory model={model} />
			<aside className="status-online rounded-xl border border-signal-emerald/30 p-4 text-sm">
				<h2 className="font-semibold">{t.policy}</h2>
				<p className="mt-1 text-xs">{t.policyDetail}</p>
			</aside>
		</>
	);
}
