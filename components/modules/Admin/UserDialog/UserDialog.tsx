"use client";

import { useState, type FormEvent } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Button, PasswordInput } from "@/components/core";
import { TRANSLATIONS } from "@/lib";
import { useUiStore } from "@/store";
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
  const [role, setRole] = useState<UserRole>(
    actorRole === "BUILDING_ADMIN" ? "OPERATOR" : user?.role ?? "OPERATOR",
  );
  const canChooseRole = actorRole === "SUPER_ADMIN";

  const [name, setName] = useState(user?.name ?? "");
  const [email, setEmail] = useState(user?.email ?? "");
  const [password, setPassword] = useState("");
  const [buildingId, setBuildingId] = useState(
    user?.buildingId ?? assignedBuildingId ?? buildings[0]?.id ?? "",
  );
  const [isActive, setIsActive] = useState(user?.isActive ?? true);
  const [saving, setSaving] = useState(false);

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSaving(true);
    try {
      if (user) {
        await onSave({
          name: name.trim(),
          email: email.trim(),
          role,
          isActive,
          buildingId: role === "SUPER_ADMIN" ? null : buildingId,
        });
      } else {
        await onSave({
          name: name.trim(),
          email: email.trim(),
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
                {t.email}
                <input required type="email" maxLength={255} value={email} onChange={(event) => setEmail(event.target.value)} className="h-10 w-full rounded-md border border-border-subtle bg-bg-primary px-3 text-sm text-text-primary outline-none focus:border-border-active" />
              </label>
              {!user && (
                <PasswordInput
                  id="new-user-password"
                  label={t.password}
                  required
                  minLength={8}
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  autoComplete="new-password"
                />
              )}
              <label className="block space-y-1.5 text-xs font-medium text-text-secondary">
                {t.role}
                <select
                  value={role}
                  disabled={!canChooseRole}
                  onChange={(event) => {
                    const nextRole = event.target.value as UserRole;
                    setRole(nextRole);
                    setBuildingId(
                      nextRole === "SUPER_ADMIN"
                        ? ""
                        : assignedBuildingId || buildingId || buildings[0]?.id || "",
                    );
                  }}
                  className="h-10 w-full rounded-md border border-border-subtle bg-bg-primary px-3 text-sm text-text-primary outline-none focus:border-border-active disabled:opacity-70"
                >
                  {USER_ROLES.map((item) => (
                    <option key={item} value={item}>
                      {t[roleTranslationKey(item)]}
                    </option>
                  ))}
                </select>
              </label>
              {role !== "SUPER_ADMIN" && (
                <label className="block space-y-1.5 text-xs font-medium text-text-secondary">
                  {t.building}
                  <select
                    required
                    value={buildingId}
                    disabled={actorRole === "BUILDING_ADMIN"}
                    onChange={(event) => setBuildingId(event.target.value)}
                    className="h-10 w-full rounded-md border border-border-subtle bg-bg-primary px-3 text-sm text-text-primary outline-none focus:border-border-active disabled:opacity-70"
                  >
                    {buildings.map((item) => (
                      <option key={item.id} value={item.id}>
                        {item.code} · {item.name}
                      </option>
                    ))}
                  </select>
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
                <Button type="submit" variant="primary" disabled={saving || (role !== "SUPER_ADMIN" && !buildingId)}>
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
