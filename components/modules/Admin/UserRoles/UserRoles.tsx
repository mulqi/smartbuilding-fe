import { Users, ShieldCheck, UserRound } from "lucide-react";
import { PanelCard } from "@/components/core";
import { USER_ROLES, roleKey } from "@/lib";
import type { UserRolesProps } from "./UserRoles.interface";

export function UserRoles({ model: { t, scoped }, summary }: UserRolesProps) {
	return (
		<section aria-label={summary ? t.title : t.guide}>
			{!summary && <h2 className="mb-3 text-lg font-semibold">{t.guide}</h2>}
			<div className="grid gap-4 sm:grid-cols-3">
				{USER_ROLES.map((role) => {
					const active = summary && role === "SUPER_ADMIN";
					const Icon = active ? Users : role === "OPERATOR" ? UserRound : ShieldCheck;
					const key = roleKey[role];
					return (
						<PanelCard key={role} className="flex items-center gap-3 rounded-xl">
							<span className="user-icon" data-tone={summary ? role : undefined}>
								<Icon size={18} strokeWidth={1.75} />
							</span>
							<div>
								{summary && (
									<p className="font-telemetry text-xl font-semibold">
										{
											scoped.filter((user) => (active ? user.isActive : user.role === role))
												.length
										}
									</p>
								)}
								<h3 className={summary ? "text-xs font-medium" : "text-sm font-semibold"}>
									{active ? t.activeUsers : t[key]}
								</h3>
								{!summary && (
									<p className="mt-1 text-xs text-text-secondary">{t[`${key}Help`]}</p>
								)}
							</div>
						</PanelCard>
					);
				})}
			</div>
		</section>
	);
}
