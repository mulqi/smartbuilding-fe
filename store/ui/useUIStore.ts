"use client";

import { create } from "zustand";
import type { Locale } from "@/lib";
import type { ComingSoonPayload } from "@/types";

export type Theme = "dark" | "light";

interface UiState {
  locale: Locale;
  setLocale: (locale: Locale) => void;
  theme: Theme;
  toggleTheme: () => void;
  setTheme: (theme: Theme) => void;
  isMobileSidebarOpen: boolean;
  openMobileSidebar: () => void;
  closeMobileSidebar: () => void;
  toggleMobileSidebar: () => void;
  comingSoonModal: {
    isOpen: boolean;
    payload: ComingSoonPayload | null;
  };
  commandPalette: { isOpen: boolean };
  openComingSoonModal: (payload: ComingSoonPayload) => void;
  closeComingSoonModal: () => void;
  setCommandPaletteOpen: (isOpen: boolean) => void;
  toggleCommandPalette: () => void;
}

export const useUiStore = create<UiState>((set, get) => ({
  locale: "id",
  setLocale: (locale) => {
    set({ locale });
    if (typeof window !== "undefined") {
      window.localStorage.setItem("smartbuilding-locale", locale);
      document.cookie = `smartbuilding-locale=${locale}; Path=/; Max-Age=31536000; SameSite=Lax`;
    }
  },
  theme: "light",
  toggleTheme: () => get().setTheme(get().theme === "dark" ? "light" : "dark"),
  setTheme: (theme) => {
    set({ theme });
    if (typeof document !== "undefined") {
      document.documentElement.dataset.theme = theme;
      const themeColor = document.querySelector<HTMLMetaElement>(
        'meta[name="theme-color"]',
      );
      if (themeColor) {
        themeColor.content = theme === "light" ? "#F4F5F7" : "#0F1115";
      }
    }
    if (typeof window !== "undefined") {
      window.localStorage.setItem("smartbuilding-theme", theme);
    }
  },
  isMobileSidebarOpen: false,
  openMobileSidebar: () => set({ isMobileSidebarOpen: true }),
  closeMobileSidebar: () => set({ isMobileSidebarOpen: false }),
  toggleMobileSidebar: () =>
    set((state) => ({ isMobileSidebarOpen: !state.isMobileSidebarOpen })),
  comingSoonModal: { isOpen: false, payload: null },
  commandPalette: { isOpen: false },
  openComingSoonModal: (payload) =>
    set({ comingSoonModal: { isOpen: true, payload } }),
  closeComingSoonModal: () =>
    set((state) => ({
      comingSoonModal: { ...state.comingSoonModal, isOpen: false },
    })),
  setCommandPaletteOpen: (isOpen) =>
    set({ commandPalette: { isOpen } }),
  toggleCommandPalette: () =>
    set((state) => ({
      commandPalette: { isOpen: !state.commandPalette.isOpen },
    })),
}));
