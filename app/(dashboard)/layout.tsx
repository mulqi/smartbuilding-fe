"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import {
  CommandPalette,
  ComingSoonModal,
  DashboardSkeleton,
  Sidebar,
  Topbar,
} from "@/components";
import { TRANSLATIONS } from "@/lib";
import { realtimeService } from "@/services/realtime";
import { useAuthStore, useBuildingStore, useUiStore } from "@/store";

export default function DashboardLayout({ children }: LayoutProps<"/">) {
  const router = useRouter();
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  const hasHydrated = useAuthStore((state) => state.hasHydrated);
  const refreshProfile = useAuthStore((state) => state.refreshProfile);
  const restoreActiveBuildingId = useBuildingStore(
    (state) => state.restoreActiveBuildingId,
  );
  const fetchDevices = useBuildingStore((state) => state.fetchDevices);
  const applyRealtimeEvent = useBuildingStore((state) => state.applyRealtimeEvent);
  const setConnectionStatus = useBuildingStore((state) => state.setConnectionStatus);
  const [dashboardReady, setDashboardReady] = useState(false);

  useEffect(() => {
    const handleUnauthorized = () => router.replace("/login");
    window.addEventListener("gardavolt:unauthorized", handleUnauthorized);
    return () => {
      window.removeEventListener("gardavolt:unauthorized", handleUnauthorized);
    };
  }, [router]);

  useEffect(() => {
    if (!hasHydrated) return;
    if (!isAuthenticated) {
      router.replace("/login");
      return;
    }
    restoreActiveBuildingId();
    let active = true;
    void (async () => {
      try {
        await refreshProfile();
        if (active) await fetchDevices();
      } catch (error) {
        toast.error(
          error instanceof Error
            ? error.message
            : TRANSLATIONS[useUiStore.getState().locale].notifications.loadFailed,
        );
      } finally {
        if (active) setDashboardReady(true);
      }
    })();
    const disconnect = realtimeService.connect(
      applyRealtimeEvent,
      setConnectionStatus,
    );
    return () => {
      active = false;
      disconnect();
    };
  }, [
    applyRealtimeEvent,
    fetchDevices,
    hasHydrated,
    isAuthenticated,
    refreshProfile,
    restoreActiveBuildingId,
    router,
    setConnectionStatus,
  ]);

  if (hasHydrated && !isAuthenticated) return null;

  return (
    <div className="flex h-screen overflow-hidden bg-bg-primary">
      <Sidebar className="hidden md:flex" />
      <div className="flex min-w-0 flex-1 flex-col">
        <Topbar />
        <main className="flex-1 overflow-y-auto">
          <div className="mx-auto flex w-full max-w-[1600px] flex-col gap-7 p-4 md:gap-8 md:p-7 xl:p-9">
            {!hasHydrated || !dashboardReady ? (
              <DashboardSkeleton />
            ) : (
              children
            )}
          </div>
        </main>
      </div>
      <ComingSoonModal />
      <CommandPalette />
    </div>
  );
}
