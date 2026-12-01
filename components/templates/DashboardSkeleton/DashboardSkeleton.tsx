import { PanelCard } from "@/components/core";
import type { DashboardSkeletonProps } from "./DashboardSkeleton.interface";

export function DashboardSkeleton({ className }: DashboardSkeletonProps) {
	return (
		<div
			aria-label="Loading building dashboard"
			aria-busy="true"
			className={`space-y-7 ${className ?? ""}`}
		>
			<div className="space-y-2">
				<div className="h-5 w-44 animate-pulse rounded bg-bg-elevated" />
				<div className="h-3 w-64 max-w-full animate-pulse rounded bg-bg-elevated" />
			</div>
			<div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
				{Array.from({ length: 4 }, (_, index) => (
					<PanelCard key={index} className="space-y-4">
						<div className="h-3 w-24 animate-pulse rounded bg-bg-elevated" />
						<div className="h-8 w-20 animate-pulse rounded bg-bg-elevated" />
						<div className="h-3 w-32 animate-pulse rounded bg-bg-elevated" />
					</PanelCard>
				))}
			</div>
			<PanelCard className="space-y-4">
				<div className="h-4 w-36 animate-pulse rounded bg-bg-elevated" />
				<div className="grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-3">
					{Array.from({ length: 6 }, (_, index) => (
						<div
							key={index}
							className="h-28 animate-pulse rounded-md border border-border-subtle bg-bg-primary"
						/>
					))}
				</div>
			</PanelCard>
		</div>
	);
}
