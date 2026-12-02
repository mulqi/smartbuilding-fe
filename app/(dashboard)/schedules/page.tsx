"use client";

import { useState } from "react";
import { Plus } from "lucide-react";
import {
  Button,
  DashboardSkeleton,
  PageHeader,
  PanelCard,
  ScheduleCard,
  ScheduleDialog,
} from "@/components";
import { TRANSLATIONS } from "@/lib";
import { useBuildingStore, useUiStore } from "@/store";
import type { ScheduleRule } from "@/types";

export default function SchedulesPage() {
  const dashboardReady = useBuildingStore((state) => state.dashboardReady);
  const schedules = useBuildingStore((state) => state.schedules);
  const devices = useBuildingStore((state) => state.devices);
  const addSchedule = useBuildingStore((state) => state.addSchedule);
  const toggleSchedule = useBuildingStore((state) => state.toggleSchedule);
  const updateSchedule = useBuildingStore((state) => state.updateSchedule);
  const deleteSchedule = useBuildingStore((state) => state.deleteSchedule);
  const locale = useUiStore((state) => state.locale);
  const t = TRANSLATIONS[locale];
  const openComingSoonModal = useUiStore(
    (state) => state.openComingSoonModal,
  );
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingSchedule, setEditingSchedule] =
    useState<ScheduleRule | null>(null);

  const closeDialog = () => {
    setDialogOpen(false);
    setEditingSchedule(null);
  };

  const openNewSchedule = () => {
    setEditingSchedule(null);
    setDialogOpen(true);
  };

  const handleSave = (schedule: Omit<ScheduleRule, "id">) => {
    if (editingSchedule) {
      updateSchedule({ ...schedule, id: editingSchedule.id });
    } else {
      addSchedule(schedule);
    }
    closeDialog();
  };

  const openPhaseTwo = (category: "hvac" | "access") => {
    openComingSoonModal({
      title: t.systems[category],
      category,
      note: t.comingSoon.notes[category],
    });
  };

  if (!dashboardReady) return <DashboardSkeleton />;

  return (
    <>
      <PageHeader
        title={t.schedules.title}
        subtitle={t.schedules.subtitle}
        action={
          <Button
            type="button"
            variant="primary"
            onClick={openNewSchedule}
            className="shrink-0"
          >
            <Plus size={16} className="h-4 w-4 shrink-0" strokeWidth={1.75} />
            {t.schedules.newSchedule}
          </Button>
        }
      />

      {schedules.length > 0 ? (
        <section
          aria-label={t.schedules.title}
          className="grid grid-cols-1 gap-4 lg:grid-cols-2"
        >
          {schedules.map((schedule) => (
            <ScheduleCard
              key={schedule.id}
              schedule={schedule}
              onEdit={(item) => {
                setEditingSchedule(item);
                setDialogOpen(true);
              }}
              onDelete={deleteSchedule}
              onToggle={toggleSchedule}
            />
          ))}
        </section>
      ) : (
        <PanelCard className="py-10 text-center">
          <p className="text-sm text-text-muted">{t.schedules.empty}</p>
        </PanelCard>
      )}

      <ScheduleDialog
        open={dialogOpen}
        schedule={editingSchedule}
        devices={devices}
        onClose={closeDialog}
        onOpenPhase2={openPhaseTwo}
        onSave={handleSave}
      />
    </>
  );
}
