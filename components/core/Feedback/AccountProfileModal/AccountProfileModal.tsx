"use client";

import { useEffect, useState, type FormEvent } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { toast } from "sonner";
import { Button, PasswordInput } from "@/components/core";
import { getCurrentAccount } from "@/services/api/auth";
import {
  setRecoveryPin,
  updateCurrentPassword,
  updateCurrentProfile,
} from "@/services/api/users";
import { useAuthStore, useUiStore } from "@/store";
import { TRANSLATIONS } from "@/lib";
import type { AccountProfileModalProps } from "./AccountProfileModal.interface";

export function AccountProfileModal({
  open,
  onClose,
}: AccountProfileModalProps) {
  const account = useAuthStore((state) => state.adminUser);
  const updateAccount = useAuthStore((state) => state.updateAccount);
  const locale = useUiStore((state) => state.locale);
  const t = TRANSLATIONS[locale].accountProfile;
  const [name, setName] = useState(account?.name ?? "");
  const [username, setUsername] = useState(
    account?.username ?? account?.email ?? "",
  );
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [pinCurrentPassword, setPinCurrentPassword] = useState("");
  const [recoveryPin, setRecoveryPinValue] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!open) return;
    let active = true;
    void getCurrentAccount()
      .then((profile) => {
        if (!active) return;
        updateAccount(profile);
        setName(profile.name);
        setUsername(profile.username ?? profile.email ?? "");
      })
      .catch((error: unknown) => {
        if (active) {
          toast.error(
            error instanceof Error ? error.message : t.loadedFailed,
          );
        }
      });
    return () => {
      active = false;
    };
  }, [open, t.loadedFailed, updateAccount]);

  const saveProfile = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setLoading(true);
    try {
      const updated = await updateCurrentProfile({
        name: name.trim(),
        username: username.trim(),
      });
      updateAccount(updated);
      toast.success(t.profileUpdated);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : t.updateFailed);
    } finally {
      setLoading(false);
    }
  };

  const savePassword = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (newPassword !== confirmPassword) {
      toast.error(t.passwordMismatch);
      return;
    }
    setLoading(true);
    try {
      await updateCurrentPassword({
        currentPassword,
        newPassword,
        confirmPassword,
      });
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
      toast.success(t.passwordUpdated);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : t.passwordFailed);
    } finally {
      setLoading(false);
    }
  };

  const saveRecoveryPin = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setLoading(true);
    try {
      await setRecoveryPin({
        currentPassword: pinCurrentPassword,
        recoveryPin,
      });
      setPinCurrentPassword("");
      setRecoveryPinValue("");
      toast.success(t.recoveryPinUpdated);
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : t.recoveryPinFailed,
      );
    } finally {
      setLoading(false);
    }
  };

  const building = account?.building;
  const buildingLabel = account?.role === "SUPER_ADMIN"
    ? t.globalAccess
    : [building?.code, building?.name, building?.address]
        .filter(Boolean)
        .join(" · ") || account?.buildingId || "—";

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="fixed inset-0 z-80 flex items-center justify-center overflow-y-auto bg-black/60 p-4"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) onClose();
          }}
        >
          <motion.section
            role="dialog"
            aria-modal="true"
            aria-labelledby="account-profile-title"
            initial={{ opacity: 0, scale: 0.97 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.98 }}
            transition={{ duration: 0.15, ease: "easeOut" }}
            className="my-auto w-full max-w-xl rounded-lg border border-border-subtle bg-bg-surface p-5 sm:p-6"
          >
            <h2 id="account-profile-title" className="text-lg font-semibold text-text-primary">
              {t.title}
            </h2>
            <div className="mt-4 rounded-md border border-border-subtle bg-bg-primary p-3">
              <p className="text-[10px] font-semibold uppercase tracking-wider text-text-muted">
                {t.buildingInfo}
              </p>
              <p className="mt-1 text-sm text-text-primary">{buildingLabel}</p>
            </div>
            <form className="mt-5 space-y-3" onSubmit={saveProfile}>
              <label className="block space-y-1.5 text-xs font-medium text-text-secondary">
                {t.name}
                <input
                  required
                  maxLength={100}
                  value={name}
                  onChange={(event) => setName(event.target.value)}
                  className="h-10 w-full rounded-md border border-border-subtle bg-bg-primary px-3 text-sm text-text-primary outline-none focus:border-border-active"
                />
              </label>
              <label className="block space-y-1.5 text-xs font-medium text-text-secondary">
                {t.username}
                <input
                  required
                  type="text"
                  maxLength={80}
                  value={username}
                  onChange={(event) => setUsername(event.target.value)}
                  autoComplete="username"
                  className="h-10 w-full rounded-md border border-border-subtle bg-bg-primary px-3 text-sm text-text-primary outline-none focus:border-border-active"
                />
              </label>
              <div className="flex justify-end gap-2">
                <Button type="button" variant="secondary" onClick={onClose}>
                  {t.cancel}
                </Button>
                <Button type="submit" variant="primary" disabled={loading}>
                  {t.saveProfile}
                </Button>
              </div>
            </form>

            <form
              className="mt-5 space-y-3 border-t border-border-subtle pt-5"
              onSubmit={savePassword}
            >
              <PasswordInput
                id="profile-current-password"
                label={t.currentPassword}
                required
                value={currentPassword}
                onChange={(event) => setCurrentPassword(event.target.value)}
                autoComplete="current-password"
              />
              <PasswordInput
                id="profile-new-password"
                label={t.newPassword}
                required
                minLength={8}
                value={newPassword}
                onChange={(event) => setNewPassword(event.target.value)}
                autoComplete="new-password"
              />
              <PasswordInput
                id="profile-confirm-password"
                label={t.confirmNewPassword}
                required
                minLength={8}
                value={confirmPassword}
                onChange={(event) => setConfirmPassword(event.target.value)}
                autoComplete="new-password"
              />
              <div className="flex justify-end">
                <Button
                  type="submit"
                  variant="secondary"
                  disabled={
                    loading ||
                    !currentPassword ||
                    newPassword.length < 8 ||
                    newPassword !== confirmPassword
                  }
                >
                  {t.changePassword}
                </Button>
              </div>
            </form>

            <form
              className="mt-5 space-y-3 border-t border-border-subtle pt-5"
              onSubmit={(event) => void saveRecoveryPin(event)}
            >
              <PasswordInput
                id="profile-pin-current-password"
                label={t.currentPassword}
                required
                value={pinCurrentPassword}
                onChange={(event) => setPinCurrentPassword(event.target.value)}
                autoComplete="current-password"
              />
              <label className="block space-y-1.5 text-xs font-medium text-text-secondary">
                {t.recoveryPin}
                <input
                  required
                  inputMode="numeric"
                  pattern="[0-9]{6}"
                  maxLength={6}
                  value={recoveryPin}
                  onChange={(event) =>
                    setRecoveryPinValue(
                      event.target.value.replace(/\D/g, "").slice(0, 6),
                    )
                  }
                  autoComplete="off"
                  className="h-10 w-full rounded-md border border-border-subtle bg-bg-primary px-3 font-telemetry text-sm tabular-nums text-text-primary outline-none focus:border-border-active"
                />
              </label>
              <div className="flex justify-end">
                <Button
                  type="submit"
                  variant="secondary"
                  disabled={
                    loading ||
                    !pinCurrentPassword ||
                    recoveryPin.length !== 6
                  }
                >
                  {t.saveRecoveryPin}
                </Button>
              </div>
            </form>
          </motion.section>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
