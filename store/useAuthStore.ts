"use client";

import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import { apiClient } from "@/services";

export interface AdminUser {
  name: string;
  email: string;
}

interface AuthState {
  adminUser: AdminUser;
  isAuthenticated: boolean;
  login: (email: string, password: string) => Promise<boolean>;
  logout: () => Promise<void>;
}

const USE_MOCK = process.env.NEXT_PUBLIC_USE_MOCK !== "false";
const DEMO_ADMIN: AdminUser = {
  name: "Mulqi Khautsar",
  email: "admin@gardavolt.id",
};

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      adminUser: DEMO_ADMIN,
      isAuthenticated: true,
      login: async (email, password) => {
        if (USE_MOCK) {
          if (
            email.trim().toLowerCase() !== DEMO_ADMIN.email ||
            password.trim().length === 0
          ) {
            return false;
          }
          const secure =
            window.location.protocol === "https:" ? "; Secure" : "";
          document.cookie = `gardavolt_session=demo; Path=/; Max-Age=604800; SameSite=Lax${secure}`;
          set({ adminUser: DEMO_ADMIN, isAuthenticated: true });
          return true;
        }

        await apiClient.post("/auth/login", { email, password });
        set({ adminUser: { ...DEMO_ADMIN, email }, isAuthenticated: true });
        return true;
      },
      logout: async () => {
        if (USE_MOCK) {
          const secure =
            window.location.protocol === "https:" ? "; Secure" : "";
          document.cookie =
            `gardavolt_session=; Path=/; Max-Age=0; SameSite=Lax${secure}`;
        } else {
          await apiClient.post("/auth/logout");
        }
        set({ isAuthenticated: false });
      },
    }),
    {
      name: "gardavolt-admin-auth",
      storage: createJSONStorage(() => localStorage),
    },
  ),
);
