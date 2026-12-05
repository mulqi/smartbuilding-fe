"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { Pencil, Plus, Search, Trash2 } from "lucide-react";
import { toast } from "sonner";
import {
  Button,
  DashboardSkeleton,
  PageHeader,
  PanelCard,
  Select,
  UserDialog,
} from "@/components";
import { TRANSLATIONS } from "@/lib";
import { useDebouncedValue } from "@/hooks";
import {
  createUser,
  deleteUser,
  getUsers,
  updateUser,
} from "@/services/api/users";
import { getAdminBuildings } from "@/services/api/buildings";
import { useAuthStore, useBuildingStore, useUiStore } from "@/store";
import type {
  BuildingRecord,
  UserCreateInput,
  UserRecord,
  UserRole,
  UserUpdateInput,
} from "@/types";

function getRoleName(role: UserRole, t: (typeof TRANSLATIONS)["en"]["usersPage"]) {
  if (role === "SUPER_ADMIN") return t.superAdmin;
  if (role === "BUILDING_ADMIN") return t.buildingAdmin;
  return t.operator;
}

function isUserCreateInput(
  input: UserCreateInput | UserUpdateInput,
): input is UserCreateInput {
  return (
    typeof input.name === "string" &&
    typeof input.username === "string" &&
    typeof input.password === "string" &&
    typeof input.role === "string" &&
    "buildingId" in input
  );
}

export default function UsersPage() {
  const router = useRouter();
  const account = useAuthStore((state) => state.adminUser);
  const hasHydrated = useAuthStore((state) => state.hasHydrated);
  const dashboardReady = useBuildingStore((state) => state.dashboardReady);
  const locale = useUiStore((state) => state.locale);
  const t = TRANSLATIONS[locale].usersPage;
  const setAvailableBuildings = useBuildingStore((state) => state.setAvailableBuildings);
  const activeBuildingId = useBuildingStore((state) => state.buildingId);
  const [users, setUsers] = useState<UserRecord[]>([]);
  const [buildings, setBuildings] = useState<BuildingRecord[]>([]);
  const [selected, setSelected] = useState<UserRecord | null>(null);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [deleting, setDeleting] = useState<UserRecord | null>(null);
  const [loading, setLoading] = useState(true);
  const [buildingFilter, setBuildingFilter] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const debouncedSearchQuery = useDebouncedValue(searchQuery);
  const effectiveBuildingFilter =
    buildingFilter ?? activeBuildingId ?? "__all__";

  const load = useCallback(async () => {
    try {
      const [nextUsers, nextBuildings] = await Promise.all([
        getUsers(),
        getAdminBuildings(),
      ]);
      setUsers(
        nextUsers.map((user) => ({
          ...user,
          building:
            nextBuildings.find((building) => building.id === user.buildingId) ??
            user.building,
        })),
      );
      setBuildings(nextBuildings);
      setAvailableBuildings(nextBuildings);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : t.title);
    } finally {
      setLoading(false);
    }
  }, [setAvailableBuildings, t.title]);
  const filteredUsers = useMemo(
    () =>
      users.filter((user) => {
        const buildingMatches =
          effectiveBuildingFilter === "__all__" ||
          user.buildingId === effectiveBuildingFilter;
        const searchMatches =
          !debouncedSearchQuery.trim() ||
          `${user.name} ${user.username} ${user.email ?? ""}`
            .toLowerCase()
            .includes(debouncedSearchQuery.trim().toLowerCase());
        return buildingMatches && searchMatches;
      }),
    [debouncedSearchQuery, effectiveBuildingFilter, users],
  );

  useEffect(() => {
    if (!hasHydrated) return;
    if (
      account?.role !== "SUPER_ADMIN" &&
      account?.role !== "BUILDING_ADMIN"
    ) {
      router.replace("/overview");
      return;
    }
    const timeout = window.setTimeout(() => void load(), 0);
    return () => window.clearTimeout(timeout);
  }, [account?.role, hasHydrated, load, router]);

  const save = async (input: UserCreateInput | UserUpdateInput) => {
    try {
      if (selected) {
        const updates: UserUpdateInput = {
          name: input.name,
          username: input.username,
          role: input.role,
          isActive: "isActive" in input ? input.isActive : selected.isActive,
          buildingId: input.buildingId,
          ...(typeof input.password === "string" && {
            password: input.password,
          }),
        };
        await updateUser(selected.id, updates);
      } else {
        if (!isUserCreateInput(input)) {
          throw new Error("A password is required when creating an account.");
        }
        await createUser(input);
      }
      await load();
      setDialogOpen(false);
      setSelected(null);
      toast.success(t.saved);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : t.saved);
      throw error;
    }
  };

  const remove = async () => {
    if (!deleting) return;
    try {
      await deleteUser(deleting.id);
      setUsers((items) => items.filter((item) => item.id !== deleting.id));
      setDeleting(null);
      toast.success(t.deleted);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : t.deleted);
    }
  };

  if (
    !hasHydrated ||
    !dashboardReady ||
    loading ||
    (account?.role !== "SUPER_ADMIN" && account?.role !== "BUILDING_ADMIN")
  ) {
    return <DashboardSkeleton />;
  }

  return (
    <>
      <PageHeader
        title={t.title}
        subtitle={t.subtitle}
        action={
          <Button
            type="button"
            variant="primary"
            onClick={() => {
              setSelected(null);
              setDialogOpen(true);
            }}
          >
            <Plus size={16} strokeWidth={1.75} />
            {t.add}
          </Button>
        }
      />
      {account.role === "SUPER_ADMIN" && (
        <div className="flex flex-col gap-2 sm:flex-row">
          <Select
            options={[
              { value: "__all__", label: t.allBuildingScopes },
              ...buildings.map((building) => ({
                value: building.id,
                label: `${building.code} · ${building.name}`,
              })),
            ]}
            value={effectiveBuildingFilter}
            onChange={setBuildingFilter}
            aria-label={t.building}
            className="h-10 w-full shrink-0 whitespace-nowrap sm:max-w-64"
          />
          <label className="flex h-10 min-w-0 flex-1 items-center gap-2 rounded-md border border-border-subtle bg-bg-surface px-3 text-text-muted focus-within:border-border-active">
            <Search size={14} className="shrink-0" strokeWidth={1.75} />
            <input
              type="search"
              value={searchQuery}
              onChange={(event) => setSearchQuery(event.target.value)}
              placeholder={t.search}
              className="min-w-0 flex-1 bg-transparent text-xs text-text-primary outline-none placeholder:text-text-muted"
            />
          </label>
        </div>
      )}
      <PanelCard padding="sm" className="overflow-x-auto">
        <table className="w-full min-w-195 text-left">
          <thead>
            <tr className="border-b border-border-subtle text-[10px] font-semibold uppercase tracking-widest text-text-muted">
              <th className="px-3 py-3">{t.name}</th>
              <th className="px-3 py-3">{t.username}</th>
              <th className="px-3 py-3">{t.role}</th>
              <th className="px-3 py-3">{t.building}</th>
              <th className="px-3 py-3">{t.active}</th>
              <th className="px-3 py-3 text-right">{t.actions}</th>
            </tr>
          </thead>
          <tbody>
            {filteredUsers.map((user) => {
              const canManage =
                account.role === "SUPER_ADMIN" ||
                (user.role === "OPERATOR" && user.id !== account.id);
              return (
                <tr key={user.id} className="border-b border-border-subtle/70 last:border-0">
                  <td className="px-3 py-4 text-sm text-text-primary">{user.name}</td>
                  <td className="px-3 py-4 font-telemetry text-xs text-text-secondary">{user.username}</td>
                  <td className="px-3 py-4 text-xs text-text-secondary">{getRoleName(user.role, t)}</td>
                  <td className="px-3 py-4 text-xs text-text-secondary">
                    {user.role === "SUPER_ADMIN"
                      ? t.allBuildings
                      : [user.building?.code, user.building?.name]
                          .filter(Boolean)
                          .join(" · ") || user.buildingId || "—"}
                  </td>
                  <td className="px-3 py-4">
                    <span className={`font-mono text-[10px] uppercase ${user.isActive ? "text-signal-emerald" : "text-text-muted"}`}>
                      {user.isActive ? t.active : t.inactive}
                    </span>
                  </td>
                  <td className="px-3 py-4">
                    <div className="flex justify-end gap-1">
                      {canManage && (
                        <button
                          type="button"
                          aria-label={`${t.edit}: ${user.name}`}
                          onClick={() => {
                            setSelected(user);
                            setDialogOpen(true);
                          }}
                          className="rounded p-1 text-text-muted hover:text-text-primary"
                        >
                          <Pencil size={15} strokeWidth={1.75} />
                        </button>
                      )}
                      {canManage && user.id !== account.id && (
                        <button
                          type="button"
                          aria-label={`${t.delete}: ${user.name}`}
                          onClick={() => setDeleting(user)}
                          className="rounded p-1 text-text-muted hover:text-red-400"
                        >
                          <Trash2 size={15} strokeWidth={1.75} />
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
        {!filteredUsers.length && (
          <p className="py-10 text-center text-sm text-text-muted">{t.empty}</p>
        )}
      </PanelCard>
      {dialogOpen && (
        <UserDialog
          key={selected?.id ?? "new"}
          open={dialogOpen}
          user={selected}
          buildings={buildings}
          actorRole={account.role}
          assignedBuildingId={account.buildingId}
          onClose={() => {
            setDialogOpen(false);
            setSelected(null);
          }}
          onSave={save}
        />
      )}
      {deleting && (
        <div className="fixed inset-0 z-80 flex items-center justify-center bg-black/60 p-4">
          <PanelCard className="w-full max-w-sm">
            <p className="text-sm text-text-primary">{t.confirmDelete}</p>
            <p className="mt-2 text-xs text-text-muted">{deleting.name} · {deleting.username}</p>
            <div className="mt-5 flex justify-end gap-2">
              <Button variant="secondary" onClick={() => setDeleting(null)}>{t.cancel}</Button>
              <Button variant="danger" onClick={() => void remove()}>{t.delete}</Button>
            </div>
          </PanelCard>
        </div>
      )}
    </>
  );
}
