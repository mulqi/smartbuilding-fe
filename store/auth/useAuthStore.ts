"use client";

import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import type { AdminAccount } from "@/types";
import { isDashboardPath } from "@/lib";
import {
  getCurrentAccount,
  loginRequest,
  logoutRequest,
} from "@/services/api/auth";
import {
  setAccessToken,
  setUnauthorizedHandler,
} from "@/services/http";
import { useBuildingStore } from "../building/useBuildingStore";

interface AuthState {
  adminUser: AdminAccount | null;
  token: string | null;
  isAuthenticated: boolean;
  hasHydrated: boolean;
  login: (username: string, password: string) => Promise<void>;
  refreshProfile: () => Promise<void>;
  logout: () => Promise<void>;
  updateAccount: (user: AdminAccount) => void;
}

function clearSessionCookie(): void {
  const secure = window.location.protocol === "https:" ? "; Secure" : "";
  document.cookie = `gardavolt_session=; Path=/; Max-Age=0; SameSite=Lax${secure}`;
}

function setSessionCookie(token: string): void {
  const secure = window.location.protocol === "https:" ? "; Secure" : "";
  document.cookie = `gardavolt_session=${encodeURIComponent(token)}; Path=/; Max-Age=604800; SameSite=Lax${secure}`;
}

function clearAuthStorage(): void {
  const authStorageKeys = [
    "gardavolt-admin-auth",
    "gardavolt-active-building-id",
    "gardavolt-login-attempts",
  ];
  for (const key of authStorageKeys) {
    window.localStorage.removeItem(key);
    window.sessionStorage.removeItem(key);
  }
}

function clearUnauthorizedSession(): void {
  clearSessionCookie();
  setAccessToken(null);
  useBuildingStore.getState().resetForLogout();
  clearAuthStorage();
  useAuthStore.setState({
    adminUser: null,
    token: null,
    isAuthenticated: false,
  });
  if (isDashboardPath(window.location.pathname)) {
    window.dispatchEvent(new Event("gardavolt:unauthorized"));
  }
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      adminUser: null,
      token: null,
      isAuthenticated: false,
      hasHydrated: false,
      login: async (username, password) => {
        const response = await loginRequest(username, password);
        setAccessToken(response.token);
        setSessionCookie(response.token);
        set({
          adminUser: response.user,
          token: response.token,
          isAuthenticated: true,
        });
      },
      refreshProfile: async () => {
        const profile = await getCurrentAccount();
        set({ adminUser: profile, isAuthenticated: true });
      },
      logout: async () => {
        try {
          await logoutRequest();
        } finally {
          clearSessionCookie();
          setAccessToken(null);
          useBuildingStore.getState().resetForLogout();
          set({
            adminUser: null,
            token: null,
            isAuthenticated: false,
          });
          useAuthStore.persist.clearStorage();
          clearAuthStorage();
          window.dispatchEvent(new Event("gardavolt:logout"));
          window.location.assign(new URL("/login", window.location.origin));
        }
      },
      updateAccount: (adminUser) =>
        set((state) => ({
          adminUser: {
            ...adminUser,
            building: adminUser.building ?? state.adminUser?.building,
          },
        })),
    }),
    {
      name: "gardavolt-admin-auth",
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({
        adminUser: state.adminUser,
        token: state.token,
        isAuthenticated: state.isAuthenticated,
      }),
      onRehydrateStorage: () => (state) => {
        setAccessToken(state?.token ?? null);
        setUnauthorizedHandler(clearUnauthorizedSession);
        queueMicrotask(() => useAuthStore.setState({ hasHydrated: true }));
      },
    },
  ),
);
