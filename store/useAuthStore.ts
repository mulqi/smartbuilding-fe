"use client";

import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";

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
      },
      logout: async () => {
        const secure =
          window.location.protocol === "https:" ? "; Secure" : "";
        document.cookie =
          `gardavolt_session=; Path=/; Max-Age=0; SameSite=Lax${secure}`;
        set({ isAuthenticated: false });
      },
    }),
    {
      name: "gardavolt-admin-auth",
      storage: createJSONStorage(() => localStorage),
    },
  ),
);
