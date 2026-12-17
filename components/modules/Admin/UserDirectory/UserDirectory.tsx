import "./UserDirectory.css";
import { Pencil, Search, ShieldCheck, UserRound, Trash2, Power } from "lucide-react";
import { Button, Select, StatusBadge, ConfirmDialog } from "@/components/core";
import { buildingOption, canManageUser, interpolate, roleKey, USER_ROLES } from "@/lib";
import { UserDialog } from "../UserDialog";
import type { UserDirectoryProps } from "./UserDirectory.interface";

export function UserDirectory({ model: m }: UserDirectoryProps) {
	const { account, t, pending } = m;
	if (!account) return null;
	const scope = interpolate(t.scope, { building: m.scope });
	const columns = [t.name, t.username, t.role, t.building, t.status, t.actions];
	return (
		<section className="min-w-0 space-y-3">
			<div>
				<h2 className="text-xl font-semibold">{t.list}</h2>
				<p className="mt-1 text-sm text-text-secondary">{scope}</p>
			</div>
			<div className="flex flex-wrap items-center gap-2 rounded-xl border border-border-subtle bg-bg-surface p-2.5">
				<label className="flex h-9 min-w-0 flex-auto items-center gap-2 rounded-md border border-border-subtle bg-bg-primary px-3 text-text-secondary focus-within:border-overview-accent">
					<Search size={16} strokeWidth={1.75} />
					<input
						className="min-w-0 flex-1 bg-transparent text-sm text-text-primary placeholder:text-text-muted"
						type="search"
						aria-label={t.search}
						placeholder={t.search}
						value={m.searchQuery}
						onChange={(e) => m.setSearchQuery(e.target.value)}
					/>
				</label>
				{account.role === "SUPER_ADMIN" && (
					<Select
						aria-label={t.building}
						value={m.buildingId}
						onChange={m.setBuildingFilter}
						options={[
							{ value: "__all__", label: t.allBuildings },
							...m.buildings.map(buildingOption),
						]}
						className="h-9 max-w-44 bg-bg-surface text-xs"
					/>
				)}
				<Select
					aria-label={t.role}
					value={m.role}
					onChange={m.setRole}
					options={[
						{ value: "all", label: t.allRoles },
						...USER_ROLES.map((value) => ({ value, label: t[roleKey[value]] })),
					]}
					className="h-9 max-w-44 bg-bg-surface text-xs"
				/>
			</div>
			<div className="overflow-hidden rounded-xl border border-border-subtle bg-bg-surface">
				<table className="admin-table" aria-label={t.list}>
					<thead>
						<tr>
							{columns.map((label) => (
								<th scope="col" key={label}>
									{label}
								</th>
							))}
						</tr>
					</thead>
					<tbody>
						{m.filteredUsers.map((user) => {
							const Icon = user.role === "OPERATOR" ? UserRound : ShieldCheck;
							const action = user.isActive ? "deactivate" : "activate";
							return (
								<tr key={user.id}>
									<th scope="row">
										<span className="flex items-center gap-2">
											<span className="user-icon">
												<Icon size={16} strokeWidth={1.75} />
											</span>
											{user.name}
										</span>
									</th>
									<td data-label={t.username}>{user.username}</td>
									<td data-label={t.role}>
										<span className="user-role" data-role={user.role}>
											{t[roleKey[user.role]]}
										</span>
									</td>
									<td data-label={t.building}>
										{user.role === "SUPER_ADMIN"
											? t.allBuildings
											: user.building?.code || user.building?.name || "–"}
									</td>
									<td data-label={t.status}>
										<StatusBadge
											status={user.isActive ? "online" : "offline"}
											label={user.isActive ? t.active : t.inactive}
											className="text-xs tracking-normal"
										/>
									</td>
									<td>
										{user.id === account.id ? (
											t.self
										) : canManageUser(account, user) ? (
											<div className="flex flex-wrap gap-1">
												<Button
													size="sm"
													aria-label={t.edit + " " + user.name}
													onClick={() => m.edit(user)}
												>
													<Pencil size={16} strokeWidth={1.75} />
													{t.edit}
												</Button>
												<Button
													size="sm"
													title={t[action]}
													aria-label={t[action] + " " + user.name}
													onClick={() => m.setPending({ user, action })}
												>
													<Power size={16} strokeWidth={1.75} />
												</Button>
												<Button
													size="sm"
													variant="ghost"
													title={t.delete}
													aria-label={t.delete + " " + user.name}
													onClick={() => m.setPending({ user, action: "delete" })}
												>
													<Trash2 size={16} strokeWidth={1.75} />
												</Button>
											</div>
										) : (
											"–"
										)}
									</td>
								</tr>
							);
						})}
					</tbody>
				</table>
				{!m.filteredUsers.length && (
					<p role="status" className="p-8 text-center text-sm text-text-secondary">
						{m.scoped.length ? t.noResults : t.empty}
					</p>
				)}
				<p className="border-t border-border-subtle p-3 text-xs text-text-muted">
					{scope} · {m.filteredUsers.length}
				</p>
			</div>
			{m.dialogOpen && (
				<UserDialog
					key={m.selected?.id ?? "new"}
					open
					user={m.selected}
					buildings={m.buildings}
					actorRole={account.role}
					assignedBuildingId={m.assignedBuildingId}
					onClose={m.close}
					onSave={m.save}
				/>
			)}
			{pending && (
				<ConfirmDialog
					title={
						pending.action === "delete"
							? t.confirmDelete
							: t[pending.action] + " " + pending.user.name + "?"
					}
					icon={pending.action === "delete" ? Trash2 : Power}
					danger={pending.action !== "activate"}
					cancelLabel={t.cancel}
					confirmLabel={t[pending.action]}
					pendingLabel={t.pending}
					onClose={() => m.setPending(null)}
					onConfirm={m.confirm}
				>
					<p className="mb-3 font-semibold text-text-primary">
						{pending.user.name} · {pending.user.username}
					</p>
					<p>{t[`${pending.action}Help`]}</p>
				</ConfirmDialog>
			)}
		</section>
	);
}
