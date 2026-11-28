"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { CommandPalette, ComingSoonModal, Sidebar, Topbar } from "@/components";
import { useAuthStore, useBuildingStore } from "@/store";

export default function DashboardLayout({ children }: LayoutProps<"/">) {
  const router = useRouter();
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  const fetchDevices = useBuildingStore((state) => state.fetchDevices);

  useEffect(() => {
    if (!isAuthenticated) {
      router.replace("/login");
      return;
    }
    void fetchDevices();
  }, [fetchDevices, isAuthenticated, router]);

  if (!isAuthenticated) return null;

  return (
    <div className="flex h-screen overflow-hidden bg-bg-primary">
      <Sidebar className="hidden md:flex" />
      <div className="flex min-w-0 flex-1 flex-col">
        <Topbar />
        <main className="flex-1 overflow-y-auto">
          <div className="mx-auto flex w-full max-w-[1600px] flex-col gap-7 p-4 md:gap-8 md:p-7 xl:p-9">
            {children}
          </div>
        </main>
      </div>
      <ComingSoonModal />
      <CommandPalette />
    </div>
  );
}
