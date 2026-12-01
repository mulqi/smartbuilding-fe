"use client";

import { useEffect, useState, type FormEvent } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  AlertCircle,
  Building2,
  Check,
  CheckCircle2,
  Circle,
  LoaderCircle,
} from "lucide-react";
import { toast } from "sonner";
import { useDebouncedValue } from "@/hooks";
import { TRANSLATIONS } from "@/lib";
import { useAuthStore, useBuildingStore, useUiStore } from "@/store";
import { getCurrentAccount } from "@/services/api/auth";
import {
  setRecoveryPin,
  updateCurrentPassword,
  updateCurrentProfile,
  verifyCurrentPassword,
} from "@/services/api/users";
import { Button, PasswordInput } from "@/components/core";
import type { AccountProfileModalProps } from "./AccountProfileModal.interface";

type AccountTab = "profile" | "password" | "recoveryPin";
type VerificationStatus = "valid" | "invalid" | "error";
interface VerificationResult {
  value: string;
  status: VerificationStatus;
}

export function AccountProfileModal({
  open,
  onClose,
}: AccountProfileModalProps) {
  const account = useAuthStore((state) => state.adminUser);
  const updateAccount = useAuthStore((state) => state.updateAccount);
  const buildings = useBuildingStore((state) => state.buildings);
  const locale = useUiStore((state) => state.locale);
  const t = TRANSLATIONS[locale].accountProfile;
  const [activeTab, setActiveTab] = useState<AccountTab>("profile");
  const [name, setName] = useState(account?.name ?? "");
  const [username, setUsername] = useState(
    account?.username ?? account?.email ?? "",
  );
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [passwordVerification, setPasswordVerification] =
    useState<VerificationResult | null>(null);
  const [pinCurrentPassword, setPinCurrentPassword] = useState("");
  const [pinVerification, setPinVerification] =
    useState<VerificationResult | null>(null);
  const [recoveryPin, setRecoveryPinValue] = useState("");
  const [loading, setLoading] = useState(false);
  const debouncedCurrentPassword = useDebouncedValue(currentPassword, 500);
  const debouncedPinCurrentPassword = useDebouncedValue(
    pinCurrentPassword,
    500,
  );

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

  useEffect(() => {
    const value = debouncedCurrentPassword;
    if (!open || !value) return;
    let active = true;
    void verifyCurrentPassword(value)
      .then((valid) => {
        if (active) {
          setPasswordVerification({
            value,
            status: valid ? "valid" : "invalid",
          });
        }
      })
      .catch((error: unknown) => {
        if (active) {
          console.error("Unable to verify the current password.", error);
          setPasswordVerification({ value, status: "error" });
        }
      });
    return () => {
      active = false;
    };
  }, [debouncedCurrentPassword, open]);

  useEffect(() => {
    const value = debouncedPinCurrentPassword;
    if (!open || !value) return;
    let active = true;
    void verifyCurrentPassword(value)
      .then((valid) => {
        if (active) {
          setPinVerification({
            value,
            status: valid ? "valid" : "invalid",
          });
        }
      })
      .catch((error: unknown) => {
        if (active) {
          console.error("Unable to verify the current password.", error);
          setPinVerification({ value, status: "error" });
        }
      });
    return () => {
      active = false;
    };
  }, [debouncedPinCurrentPassword, open]);

  const currentPasswordValue = currentPassword;
  const debouncedCurrentPasswordValue = debouncedCurrentPassword;
  const passwordVerificationMatches =
    currentPasswordValue.length > 0 &&
    currentPasswordValue === debouncedCurrentPasswordValue &&
    passwordVerification?.value === debouncedCurrentPasswordValue;
  const currentPasswordVerified =
    passwordVerificationMatches && passwordVerification?.status === "valid";
  const currentPasswordChecking =
    currentPasswordValue.length > 0 && !passwordVerificationMatches;

  const pinCurrentPasswordValue = pinCurrentPassword;
  const debouncedPinPasswordValue = debouncedPinCurrentPassword;
  const pinVerificationMatches =
    pinCurrentPasswordValue.length > 0 &&
    pinCurrentPasswordValue === debouncedPinPasswordValue &&
    pinVerification?.value === debouncedPinPasswordValue;
  const pinCurrentPasswordVerified =
    pinVerificationMatches && pinVerification?.status === "valid";
  const pinPasswordChecking =
    pinCurrentPasswordValue.length > 0 && !pinVerificationMatches;
  const renderVerificationStatus = (
    value: string,
    isChecking: boolean,
    isVerified: boolean,
    result: VerificationResult | null,
    matchesCurrentValue: boolean,
  ) => {
    if (!value) return null;
    if (!isChecking && !isVerified && !matchesCurrentValue) return null;
    const status = isChecking
      ? "checking"
      : isVerified
        ? "valid"
        : result?.status ?? "error";
    return (
      <div
        aria-live="polite"
        className="flex min-h-5 items-center gap-1.5 text-[11px]"
      >
        {status === "checking" ? (
          <>
            <LoaderCircle
              size={13}
              className="animate-spin text-text-muted"
              aria-hidden="true"
            />
            <span className="text-text-muted">{t.checkingPassword}</span>
          </>
        ) : status === "valid" ? (
          <>
            <CheckCircle2
              size={13}
              className="text-signal-emerald"
              aria-hidden="true"
            />
            <span className="text-signal-emerald">
              {t.currentPasswordVerified}
            </span>
          </>
        ) : (
          <>
            <AlertCircle
              size={13}
              className="text-signal-crimson"
              aria-hidden="true"
            />
            <span className="text-signal-crimson">
              {status === "invalid"
                ? t.currentPasswordIncorrect
                : t.passwordVerificationFailed}
            </span>
          </>
        )}
      </div>
    );
  };

  const passwordRules = [
    { key: "minimumLength", valid: newPassword.length >= 8 },
    { key: "uppercase", valid: /[A-Z]/.test(newPassword) },
    { key: "lowercase", valid: /[a-z]/.test(newPassword) },
    { key: "number", valid: /\d/.test(newPassword) },
    { key: "specialCharacter", valid: /[^A-Za-z0-9]/.test(newPassword) },
  ] as const;
  const passwordRulesValid = passwordRules.every((rule) => rule.valid);
  const passwordsMatch =
    newPassword.length > 0 && newPassword === confirmPassword;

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
    if (
      !currentPasswordVerified ||
      !passwordRulesValid ||
      !passwordsMatch
    ) {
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
      setPasswordVerification(null);
      toast.success(t.passwordUpdated);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : t.passwordFailed);
    } finally {
      setLoading(false);
    }
  };

  const saveRecoveryPin = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!pinCurrentPasswordVerified || recoveryPin.length !== 6) return;
    setLoading(true);
    try {
      await setRecoveryPin({
        currentPassword: pinCurrentPassword,
        recoveryPin,
      });
      setPinCurrentPassword("");
      setRecoveryPinValue("");
      setPinVerification(null);
      toast.success(t.recoveryPinUpdated);
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : t.recoveryPinFailed,
      );
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    if (activeTab === "profile") void saveProfile(event);
    else if (activeTab === "password") void savePassword(event);
    else void saveRecoveryPin(event);
  };

  const building =
    account?.building ??
    buildings.find((item) => item.id === account?.buildingId);
  const buildingLabel =
    account?.role === "SUPER_ADMIN"
      ? t.globalAccess
      : [building?.code, building?.name, building?.address]
          .filter(Boolean)
          .join(" · ") ||
        account?.buildingId ||
        "—";
  const tabLabels: Record<AccountTab, string> = {
    profile: t.profileTab,
    password: t.passwordTab,
    recoveryPin: t.recoveryPinTab,
  };
  const primaryLabel: Record<AccountTab, string> = {
    profile: t.saveProfile,
    password: t.changePassword,
    recoveryPin: t.saveRecoveryPin,
  };
  const primaryDisabled =
    loading ||
    (activeTab === "profile" && (!name.trim() || !username.trim())) ||
    (activeTab === "password" &&
      (!currentPasswordVerified || !passwordRulesValid || !passwordsMatch)) ||
    (activeTab === "recoveryPin" &&
      (!pinCurrentPasswordVerified || recoveryPin.length !== 6));
  const handleClose = () => {
    setActiveTab("profile");
    setCurrentPassword("");
    setNewPassword("");
    setConfirmPassword("");
    setPasswordVerification(null);
    setPinCurrentPassword("");
    setPinVerification(null);
    setRecoveryPinValue("");
    onClose();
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
            if (!loading && event.target === event.currentTarget) handleClose();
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
            className="my-auto flex max-h-[calc(100dvh-2rem)] w-full max-w-lg flex-col overflow-hidden rounded-lg border border-border-subtle bg-bg-surface p-5 sm:p-6"
          >
            <h2
              id="account-profile-title"
              className="shrink-0 text-lg font-semibold text-text-primary"
            >
              {t.title}
            </h2>
            <div
              role="tablist"
              aria-label={t.title}
              className="mt-4 grid shrink-0 grid-cols-3 gap-1 rounded-md border border-border-subtle bg-bg-primary p-1"
            >
              {(Object.keys(tabLabels) as AccountTab[]).map((tab) => (
                <button
                  key={tab}
                  id={`account-tab-${tab}`}
                  type="button"
                  role="tab"
                  aria-selected={activeTab === tab}
                  aria-controls="account-tabpanel"
                  disabled={loading}
                  onClick={() => setActiveTab(tab)}
                  className={`min-w-0 rounded px-2 py-2 text-xs font-medium transition-colors ${
                    activeTab === tab
                      ? "bg-bg-elevated text-text-primary"
                      : "text-text-muted hover:text-text-secondary"
                  }`}
                >
                  {tabLabels[tab]}
                </button>
              ))}
            </div>
            <form
              className="flex min-h-0 flex-1 flex-col"
              onSubmit={handleSubmit}
            >
              <div
                id="account-tabpanel"
                role="tabpanel"
                aria-labelledby={`account-tab-${activeTab}`}
                className="min-h-0 flex-1 space-y-3 overflow-y-auto py-4"
              >
                {activeTab === "profile" && (
                  <>
                    <div className="space-y-1.5">
                      <p className="text-xs font-medium text-text-secondary">
                        {t.buildingInfo}
                      </p>
                      <div
                        title={buildingLabel}
                        className="flex h-10 items-center gap-2 rounded-md border border-border-subtle bg-bg-primary px-3 text-sm text-text-secondary"
                      >
                        <Building2
                          size={14}
                          className="shrink-0 text-text-muted"
                          strokeWidth={1.75}
                        />
                        <span className="truncate">{buildingLabel}</span>
                      </div>
                    </div>
                    <label className="block space-y-1.5 text-xs font-medium text-text-secondary">
                      {t.name}
                      <input
                        required
                        maxLength={100}
                        value={name}
                        onChange={(event) => setName(event.target.value)}
                        disabled={loading}
                        className="h-10 w-full rounded-md border border-border-subtle bg-bg-primary px-3 text-sm text-text-primary outline-none focus:border-border-active disabled:opacity-60"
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
                        disabled={loading}
                        className="h-10 w-full rounded-md border border-border-subtle bg-bg-primary px-3 text-sm text-text-primary outline-none focus:border-border-active disabled:opacity-60"
                      />
                    </label>
                  </>
                )}
                {activeTab === "password" && (
                  <>
                    <PasswordInput
                      id="profile-current-password"
                      label={t.currentPassword}
                      required
                      value={currentPassword}
                      onChange={(event) => {
                        setCurrentPassword(event.target.value);
                        setPasswordVerification(null);
                      }}
                      autoComplete="current-password"
                      disabled={loading}
                    />
                    {renderVerificationStatus(
                      currentPasswordValue,
                      currentPasswordChecking,
                      currentPasswordVerified,
                      passwordVerification,
                      passwordVerificationMatches,
                    )}
                    <PasswordInput
                      id="profile-new-password"
                      label={t.newPassword}
                      required
                      value={newPassword}
                      onChange={(event) => setNewPassword(event.target.value)}
                      autoComplete="new-password"
                      disabled={!currentPasswordVerified || loading}
                    />
                    <div className="grid grid-cols-2 gap-x-3 gap-y-1">
                      {passwordRules.map((rule) => (
                        <span
                          key={rule.key}
                          className={`flex min-w-0 items-center gap-1 text-[10px] ${
                            rule.valid
                              ? "text-signal-emerald"
                              : "text-text-muted"
                          }`}
                        >
                          {rule.valid ? (
                            <Check
                              size={11}
                              className="shrink-0"
                              aria-hidden="true"
                            />
                          ) : (
                            <Circle
                              size={9}
                              className="shrink-0"
                              aria-hidden="true"
                            />
                          )}
                          <span className="truncate">
                            {t.passwordRules[rule.key]}
                          </span>
                        </span>
                      ))}
                    </div>
                    <PasswordInput
                      id="profile-confirm-password"
                      label={t.confirmNewPassword}
                      required
                      value={confirmPassword}
                      onChange={(event) =>
                        setConfirmPassword(event.target.value)
                      }
                      autoComplete="new-password"
                      disabled={!currentPasswordVerified || loading}
                    />
                    {confirmPassword && (
                      <p
                        aria-live="polite"
                        className={`flex items-center gap-1.5 text-[11px] ${
                          passwordsMatch
                            ? "text-signal-emerald"
                            : "text-signal-crimson"
                        }`}
                      >
                        {passwordsMatch ? (
                          <CheckCircle2 size={13} aria-hidden="true" />
                        ) : (
                          <AlertCircle size={13} aria-hidden="true" />
                        )}
                        {passwordsMatch
                          ? t.passwordsMatch
                          : t.passwordMismatch}
                      </p>
                    )}
                  </>
                )}
                {activeTab === "recoveryPin" && (
                  <>
                    <PasswordInput
                      id="profile-pin-current-password"
                      label={t.currentPassword}
                      required
                      value={pinCurrentPassword}
                      onChange={(event) => {
                        setPinCurrentPassword(event.target.value);
                        setPinVerification(null);
                      }}
                      autoComplete="current-password"
                      disabled={loading}
                    />
                    {renderVerificationStatus(
                      pinCurrentPasswordValue,
                      pinPasswordChecking,
                      pinCurrentPasswordVerified,
                      pinVerification,
                      pinVerificationMatches,
                    )}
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
                        disabled={!pinCurrentPasswordVerified || loading}
                        className="h-10 w-full rounded-md border border-border-subtle bg-bg-primary px-3 font-telemetry text-sm tabular-nums text-text-primary outline-none focus:border-border-active disabled:opacity-60"
                      />
                    </label>
                  </>
                )}
              </div>
              <div className="flex shrink-0 justify-end gap-2 border-t border-border-subtle pt-4">
                <Button
                  type="button"
                  variant="secondary"
                  disabled={loading}
                  onClick={handleClose}
                >
                  {t.cancel}
                </Button>
                <Button type="submit" variant="primary" disabled={primaryDisabled}>
                  {primaryLabel[activeTab]}
                </Button>
              </div>
            </form>
          </motion.section>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
