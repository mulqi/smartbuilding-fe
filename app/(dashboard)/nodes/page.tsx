"use client";
import { DashboardSkeleton, DeviceDirectory } from "@/components";
import { useBuildingStore } from "@/store";
export default function NodesPage() {
	const ready = useBuildingStore((s) => s.dashboardReady);
	return ready ? <DeviceDirectory /> : <DashboardSkeleton />;
}
