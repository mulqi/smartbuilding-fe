"use client";

import { useState, type FormEvent } from "react";
import { useModalDialog } from "@/hooks";
import { AlertCircle, Building2, CheckCircle2, LockKeyhole } from "lucide-react";
import { Button, PasswordInput, Select } from "@/components/core";
import { USER_ROLES, roleKey, TRANSLATIONS } from "@/lib";
import { useBuildingStore, useUiStore } from "@/store";
import type { UserRole } from "@/types";
import type { UserDialogProps } from "./UserDialog.interface";

export function UserDialog({
  open,
  user,
  buildings,
  actorRole,
  assignedBuildingId,
  onClose,
  onSave,
}: UserDialogProps) {
  const dialog = useModalDialog(open);
  const locale = useUiStore((state) => state.locale);
  const t = TRANSLATIONS[locale].usersPage;
  const passwordT = TRANSLATIONS[locale].accountProfile;
  const activeBuildingId = useBuildingStore((state) => state.buildingId);
  const activeBuilding = useBuildingStore((state) => state.building);
  const [role, setRole] = useState<UserRole>(
    actorRole === "BUILDING_ADMIN" ? "OPERATOR" : (user?.role ?? "OPERATOR"),
  );
  const canChooseRole = actorRole === "SUPER_ADMIN";

  const [name, setName] = useState(user?.name ?? "");
  const [username, setUsername] = useState(user?.username ?? user?.email ?? "");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [buildingId, setBuildingId] = useState(
    user?.buildingId ?? assignedBuildingId ?? activeBuildingId ?? buildings[0]?.id ?? "",
  );

  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);
  const requiresPasswordConfirmation = Boolean(user && password.length > 0);
  const passwordsMatch = requiresPasswordConfirmation && password === confirmPassword;

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (saving || (requiresPasswordConfirmation && !passwordsMatch)) return;
    setError("");
    setSaving(true);
    try {
      if (user) {
        await onSave({
          name: name.trim(),
          username: username.trim(),
          ...(password.trim() && { password }),
          role,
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
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : t.error);
    } finally {
      setSaving(false);
    }
  };

  return (
    <dialog
      ref={dialog}
      className="confirm-dialog"
      aria-labelledby="user-dialog-title"
      onCancel={(event) => {
        event.preventDefault();
        if (!saving) onClose();
      }}
      onClick={(event) => {
        if (!saving && event.target === event.currentTarget) onClose();
      }}
    >
      <div className="p-5">
        <h2 id="user-dialog-title" className="text-lg font-semibold text-text-primary">
          {user ? t.edit : t.add}
        </h2>
        <form className="mt-5 space-y-3" onSubmit={(event) => void submit(event)}>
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
                onChange={(event) => setConfirmPassword(event.target.value)}
                autoComplete="new-password"
              />
              {confirmPassword.length > 0 && (
                <p
                  aria-live="polite"
                  className={`flex items-center gap-1.5 text-xs ${
                    passwordsMatch ? "text-signal-emerald" : "text-signal-crimson"
                  }`}
                >
                  {passwordsMatch ? (
                    <CheckCircle2 size={14} aria-hidden="true" />
                  ) : (
                    <AlertCircle size={14} aria-hidden="true" />
                  )}
                  {passwordsMatch ? passwordT.passwordsMatch : passwordT.passwordMismatch}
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
                  label: t[roleKey[item]],
                }))}
                value={role}
                onChange={(value) => {
                  const nextRole = value as UserRole;
                  setRole(nextRole);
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
                    {activeBuilding?.code ?? activeBuilding?.name ?? assignedBuildingId ?? ""}
                  </span>
                </span>
              )}
            </label>
          )}
          {error && (
            <p role="alert" className="text-sm text-signal-crimson">
              {error}
            </p>
          )}
          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" disabled={saving} variant="secondary" onClick={onClose}>
              {t.cancel}
            </Button>
            <Button
              type="submit"
              variant="primary"
              className="admin-primary"
              disabled={
                saving ||
                (role !== "SUPER_ADMIN" && !buildingId) ||
                (requiresPasswordConfirmation && (!confirmPassword || !passwordsMatch))
              }
            >
              {saving ? t.pending : t.save}
            </Button>
          </div>
        </form>
      </div>
    </dialog>
  );
}
