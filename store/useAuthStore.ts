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
  login: (email: string, password: string) => boolean;
  logout: () => void;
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
      login: (email, password) => {
        if (
          email.trim().toLowerCase() !== DEMO_ADMIN.email ||
          password.trim().length === 0
        ) {
          return false;
        }
        set({ adminUser: DEMO_ADMIN, isAuthenticated: true });
        return true;
      },
      logout: () => set({ isAuthenticated: false }),
    }),
    {
      name: "gardavolt-admin-auth",
      storage: createJSONStorage(() => localStorage),
    },
  ),
);
