"use client";

import { Plus } from "lucide-react";
import { Button, DashboardSkeleton, PageHeader, ScheduleDirectory } from "@/components";
import { useSchedules } from "@/hooks";
import { useBuildingStore } from "@/store";

export default function SchedulesPage() {
	const buildingId = useBuildingStore((s) => s.buildingId);
	return <BuildingSchedules key={buildingId} />;
}

function BuildingSchedules() {
	const model = useSchedules();
	if (!model.ready) return <DashboardSkeleton />;
	const { t } = model;
	return (
		<>
			<PageHeader
				title={t.title}
				subtitle={t.subtitle}
				eyebrow={model.eyebrow}
				action={
					<Button
						className="admin-primary shrink-0"
						onClick={() => model.setAction({ kind: "edit", rule: null })}
					>
						<Plus size={16} strokeWidth={1.75} />
						{t.newSchedule}
					</Button>
				}
			/>
			<ScheduleDirectory model={model} />
		</>
	);
}
