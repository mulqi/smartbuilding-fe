"use client";

import { useState, type FormEvent } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { AlertCircle, Building2, CheckCircle2, LockKeyhole } from "lucide-react";
import { Button, PasswordInput, Select } from "@/components/core";
import { TRANSLATIONS } from "@/lib";
import { useBuildingStore, useUiStore } from "@/store";
import type { UserRole } from "@/types";
import type { UserDialogProps } from "./UserDialog.interface";

const USER_ROLES: UserRole[] = ["SUPER_ADMIN", "BUILDING_ADMIN", "OPERATOR"];

function roleTranslationKey(role: UserRole): "superAdmin" | "buildingAdmin" | "operator" {
  if (role === "SUPER_ADMIN") return "superAdmin";
  if (role === "BUILDING_ADMIN") return "buildingAdmin";
  return "operator";
}

export function UserDialog({
  open,
  user,
  buildings,
  actorRole,
  assignedBuildingId,
  onClose,
  onSave,
}: UserDialogProps) {
  const locale = useUiStore((state) => state.locale);
  const t = TRANSLATIONS[locale].usersPage;
  const passwordT = TRANSLATIONS[locale].accountProfile;
  const activeBuildingId = useBuildingStore((state) => state.buildingId);
  const activeBuilding = useBuildingStore((state) => state.building);
  const [role, setRole] = useState<UserRole>(
    actorRole === "BUILDING_ADMIN" ? "OPERATOR" : user?.role ?? "OPERATOR",
  );
  const canChooseRole = actorRole === "SUPER_ADMIN";

  const [name, setName] = useState(user?.name ?? "");
  const [username, setUsername] = useState(
    user?.username ?? user?.email ?? "",
  );
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [buildingId, setBuildingId] = useState(
    user?.buildingId ?? activeBuildingId ?? assignedBuildingId ?? buildings[0]?.id ?? "",
  );
  const [isActive, setIsActive] = useState(user?.isActive ?? true);
  const [saving, setSaving] = useState(false);
  const requiresPasswordConfirmation = Boolean(user && password.length > 0);
  const passwordsMatch =
    requiresPasswordConfirmation && password === confirmPassword;

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (requiresPasswordConfirmation && !passwordsMatch) return;
    setSaving(true);
    try {
      if (user) {
        await onSave({
          name: name.trim(),
          username: username.trim(),
          ...(password.trim() && { password: password.trim() }),
          role,
          isActive,
          buildingId: role === "SUPER_ADMIN" ? null : buildingId,
        });
      } else {
        await onSave({
          name: name.trim(),
          username: username.trim(),
          password,
          role: canChooseRole ? role : "OPERATOR",
          buildingId: role === "SUPER_ADMIN" ? null : buildingId,
        });
      }
      onClose();
    } catch {
      return;
    } finally {
      setSaving(false);
    }
  };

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
            aria-labelledby="user-dialog-title"
            initial={{ opacity: 0, scale: 0.97 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.98 }}
            className="my-auto w-full max-w-lg rounded-lg border border-border-subtle bg-bg-surface p-5"
          >
            <h2 id="user-dialog-title" className="text-lg font-semibold text-text-primary">
              {user ? t.edit : t.add}
            </h2>
            <form className="mt-5 space-y-3" onSubmit={(event) => void submit(event)}>
              <label className="block space-y-1.5 text-xs font-medium text-text-secondary">
                {t.name}
                <input required maxLength={100} value={name} onChange={(event) => setName(event.target.value)} className="h-10 w-full rounded-md border border-border-subtle bg-bg-primary px-3 text-sm text-text-primary outline-none focus:border-border-active" />
              </label>
              <label className="block space-y-1.5 text-xs font-medium text-text-secondary">
                {t.username}
                <input required type="text" maxLength={80} value={username} onChange={(event) => setUsername(event.target.value)} autoComplete="username" className="h-10 w-full rounded-md border border-border-subtle bg-bg-primary px-3 text-sm text-text-primary outline-none focus:border-border-active" />
              </label>
              <PasswordInput
                id="new-user-password"
                label={user ? t.newPassword : t.password}
                required={!user}
                minLength={8}
                value={password}
                onChange={(event) => {
                  const nextPassword = event.target.value;
                  setPassword(nextPassword);
                  if (!nextPassword) setConfirmPassword("");
                }}
                autoComplete="new-password"
                placeholder={user ? t.passwordPlaceholder : undefined}
              />
              {requiresPasswordConfirmation && (
                <>
                  <PasswordInput
                    id="confirm-user-password"
                    label={passwordT.confirmNewPassword}
                    required
                    minLength={8}
                    value={confirmPassword}
                    onChange={(event) =>
                      setConfirmPassword(event.target.value)
                    }
                    autoComplete="new-password"
                  />
                  {confirmPassword.length > 0 && (
                    <p
                      aria-live="polite"
                      className={`flex items-center gap-1.5 text-xs ${
                        passwordsMatch
                          ? "text-signal-emerald"
                          : "text-signal-crimson"
                      }`}
                    >
                      {passwordsMatch ? (
                        <CheckCircle2 size={14} aria-hidden="true" />
                      ) : (
                        <AlertCircle size={14} aria-hidden="true" />
                      )}
                      {passwordsMatch
                        ? passwordT.passwordsMatch
                        : passwordT.passwordMismatch}
                    </p>
                  )}
                </>
              )}
              <label className="block space-y-1.5 text-xs font-medium text-text-secondary">
                {t.role}
                {canChooseRole ? (
                  <Select
                    options={USER_ROLES.map((item) => ({
                      value: item,
                      label: t[roleTranslationKey(item)],
                    }))}
                    value={role}
                    onChange={(value) => {
                      const nextRole = value as UserRole;
                      setRole(nextRole);
                      setBuildingId(
                        nextRole === "SUPER_ADMIN"
                          ? ""
                          : activeBuildingId ??
                              assignedBuildingId ??
                              buildings[0]?.id ??
                              "",
                      );
                    }}
                    aria-label={t.role}
                    className="h-10 w-full bg-bg-primary px-3 text-sm"
                  />
                ) : (
                  <span className="flex h-10 items-center gap-2 rounded-md border border-border-subtle bg-bg-primary px-3 text-sm text-text-secondary">
                    <LockKeyhole size={14} className="shrink-0 text-text-muted" />
                    {t.operator}
                  </span>
                )}
              </label>
              {role !== "SUPER_ADMIN" && (
                <label className="block space-y-1.5 text-xs font-medium text-text-secondary">
                  {t.building}
                  {actorRole === "SUPER_ADMIN" ? (
                    <Select
                      options={buildings.map((item) => ({
                        value: item.id,
                        label: `${item.code} · ${item.name}`,
                      }))}
                      value={buildingId}
                      onChange={setBuildingId}
                      aria-label={t.building}
                      className="h-10 w-full bg-bg-primary px-3 text-sm"
                    />
                  ) : (
                    <span className="flex h-10 items-center gap-2 rounded-md border border-border-subtle bg-bg-primary px-3 text-sm text-text-secondary">
                      <LockKeyhole size={14} className="shrink-0 text-text-muted" />
                      <Building2 size={14} className="shrink-0" />
                      <span className="truncate">
                        {activeBuilding?.code ??
                          activeBuilding?.name ??
                          assignedBuildingId ??
                          ""}
                      </span>
                    </span>
                  )}
                </label>
              )}
              {user && (
                <label className="flex items-center gap-2 text-xs text-text-secondary">
                  <input type="checkbox" checked={isActive} onChange={(event) => setIsActive(event.target.checked)} />
                  {t.active}
                </label>
              )}
              <div className="flex justify-end gap-2 pt-2">
                <Button type="button" variant="secondary" onClick={onClose}>
                  {t.cancel}
                </Button>
                <Button
                  type="submit"
                  variant="primary"
                  disabled={
                    saving ||
                    (role !== "SUPER_ADMIN" && !buildingId) ||
                    (requiresPasswordConfirmation &&
                      (!confirmPassword || !passwordsMatch))
                  }
                >
                  {t.save}
                </Button>
              </div>
            </form>
          </motion.section>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
