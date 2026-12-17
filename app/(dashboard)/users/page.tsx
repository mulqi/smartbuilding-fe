"use client";
import { Plus } from "lucide-react";
import { Button, DashboardSkeleton, PageHeader, UserDirectory, UserRoles } from "@/components";
import { useUserManagement } from "@/hooks";
import { TRANSLATIONS } from "@/lib";
import { useUiStore } from "@/store";

export default function UsersPage() {
	const model = useUserManagement();
	const locale = useUiStore((s) => s.locale);
	const { ready, t, scope } = model;
	if (!ready) return <DashboardSkeleton />;
	return (
		<>
			<PageHeader
				eyebrow={TRANSLATIONS[locale].ringkasan.operations + " / " + scope}
				title={t.title}
				subtitle={t.subtitle}
				action={
					<Button
						className="admin-primary shrink-0"
						disabled={model.failed}
						onClick={() => model.edit(null)}
					>
						<Plus size={16} strokeWidth={1.75} />
						{t.add}
					</Button>
				}
			/>
			{model.failed ? (
				<div role="alert" className="space-y-3">
					<p>{t.loadError}</p>
					<Button onClick={() => void model.load()}>{t.retry}</Button>
				</div>
			) : (
				<>
					<UserRoles model={model} summary />
					<UserDirectory model={model} />
					<UserRoles model={model} />
				</>
			)}
		</>
	);
}
