"use client";

import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Pencil, Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { BuildingDialog, Button, PageHeader, PanelCard } from "@/components";
import { TRANSLATIONS } from "@/lib";
import {
  createBuilding,
  deleteBuilding,
  getAdminBuildings,
  updateBuilding,
} from "@/services";
import { useAuthStore, useBuildingStore, useUiStore } from "@/store";
import type { BuildingInput, BuildingRecord } from "@/types";

export default function BuildingsPage() {
  const router = useRouter();
  const account = useAuthStore((state) => state.adminUser);
  const hasHydrated = useAuthStore((state) => state.hasHydrated);
  const locale = useUiStore((state) => state.locale);
  const t = TRANSLATIONS[locale].buildingsPage;
  const setAvailableBuildings = useBuildingStore((state) => state.setAvailableBuildings);
  const [buildings, setBuildings] = useState<BuildingRecord[]>([]);
  const [selected, setSelected] = useState<BuildingRecord | null>(null);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [deleting, setDeleting] = useState<BuildingRecord | null>(null);

  const loadBuildings = useCallback(async () => {
    try {
      const available = await getAdminBuildings();
      setBuildings(available);
      setAvailableBuildings(available);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : t.title);
    }
  }, [setAvailableBuildings, t.title]);

  useEffect(() => {
    if (!hasHydrated) return;
    if (account?.role !== "SUPER_ADMIN") {
      router.replace("/");
      return;
    }
    const timeout = window.setTimeout(() => void loadBuildings(), 0);
    return () => window.clearTimeout(timeout);
  }, [account?.role, hasHydrated, loadBuildings, router]);

  const save = async (input: BuildingInput) => {
    try {
      if (selected) await updateBuilding(selected.id, input);
      else await createBuilding(input);
      await loadBuildings();
      toast.success(t.saved);
      setDialogOpen(false);
      setSelected(null);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : t.saved);
      throw error;
    }
  };

  const remove = async () => {
    if (!deleting) return;
    try {
      await deleteBuilding(deleting.id);
      await loadBuildings();
      toast.success(t.deleted);
      setDeleting(null);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : t.deleted);
    }
  };

  if (!hasHydrated || account?.role !== "SUPER_ADMIN") return null;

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
      <PanelCard padding="sm" className="overflow-x-auto">
        <table className="w-full min-w-[760px] text-left">
          <thead>
            <tr className="border-b border-border-subtle text-[10px] font-semibold uppercase tracking-widest text-text-muted">
              <th className="px-3 py-3">{t.code}</th>
              <th className="px-3 py-3">{t.name}</th>
              <th className="px-3 py-3">{t.address}</th>
              <th className="px-3 py-3">{t.timezone}</th>
              <th className="px-3 py-3 text-right">{t.actions}</th>
            </tr>
          </thead>
          <tbody>
            {buildings.map((building) => (
              <tr key={building.id} className="border-b border-border-subtle/70 last:border-0">
                <td className="px-3 py-4 font-telemetry text-xs text-text-primary">{building.code}</td>
                <td className="px-3 py-4 text-sm text-text-primary">{building.name}</td>
                <td className="px-3 py-4 text-xs text-text-secondary">{building.address || "—"}</td>
                <td className="px-3 py-4 font-telemetry text-xs text-text-secondary">{building.timezone}</td>
                <td className="px-3 py-4">
                  <div className="flex justify-end gap-1">
                    <button
                      type="button"
                      aria-label={`${t.edit}: ${building.name}`}
                      onClick={() => {
                        setSelected(building);
                        setDialogOpen(true);
                      }}
                      className="rounded p-1 text-text-muted hover:text-text-primary"
                    >
                      <Pencil size={15} strokeWidth={1.75} />
                    </button>
                    <button
                      type="button"
                      aria-label={`${t.delete}: ${building.name}`}
                      onClick={() => setDeleting(building)}
                      className="rounded p-1 text-text-muted hover:text-red-400"
                    >
                      <Trash2 size={15} strokeWidth={1.75} />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {!buildings.length && (
          <p className="py-10 text-center text-sm text-text-muted">{t.empty}</p>
        )}
      </PanelCard>
      {dialogOpen && (
        <BuildingDialog
          key={selected?.id ?? "new"}
          open={dialogOpen}
          building={selected}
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
            <p className="mt-2 font-telemetry text-xs text-text-muted">{deleting.code} · {deleting.name}</p>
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
