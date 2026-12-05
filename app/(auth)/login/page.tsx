"use client";

import {
	useEffect,
	useId,
	useRef,
	useState,
	type FormEvent,
} from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight, LockKeyhole, X } from "lucide-react";
import { toast } from "sonner";
import { Button, PanelCard, PasswordInput, StatusBadge } from "@/components";
import { TRANSLATIONS } from "@/lib";
import { ApiClientError } from "@/services/http";
import { resetPassword } from "@/services/api/auth";
import { useAuthStore, useUiStore } from "@/store";

const LOGIN_ATTEMPTS_KEY = "gardavolt-login-attempts";
const MAX_LOGIN_ATTEMPTS = 3;
const DEFAULT_LOCKOUT_SECONDS = 120;

interface LoginAttemptState {
	failedAttempts: number;
	lockoutUntil: number;
}

function readLoginAttempts(): LoginAttemptState {
	try {
		const value = localStorage.getItem(LOGIN_ATTEMPTS_KEY);
		if (!value) return { failedAttempts: 0, lockoutUntil: 0 };
		const parsed: unknown = JSON.parse(value);
		if (
			typeof parsed === "object" &&
			parsed !== null &&
			"failedAttempts" in parsed &&
			"lockoutUntil" in parsed &&
			typeof parsed.failedAttempts === "number" &&
			typeof parsed.lockoutUntil === "number"
		) {
			return {
				failedAttempts: Math.max(0, Math.floor(parsed.failedAttempts)),
				lockoutUntil: Math.max(0, parsed.lockoutUntil),
			};
		}
	} catch {
		localStorage.removeItem(LOGIN_ATTEMPTS_KEY);
	}
	return { failedAttempts: 0, lockoutUntil: 0 };
}

function formatCountdown(milliseconds: number): string {
	const seconds = Math.max(0, Math.ceil(milliseconds / 1000));
	const minutes = Math.floor(seconds / 60);
	return `${String(minutes).padStart(2, "0")}:${String(seconds % 60).padStart(2, "0")}`;
}

export default function LoginPage() {
	const router = useRouter();
	const loginFormId = useId();
	const loginFormRef = useRef<HTMLFormElement>(null);
	const usernameInputRef = useRef<HTMLInputElement>(null);
	const passwordInputRef = useRef<HTMLInputElement>(null);
	const locale = useUiStore((state) => state.locale);
	const login = useAuthStore((state) => state.login);
	const t = TRANSLATIONS[locale];
	const [username, setUsername] = useState("");
	const [password, setPassword] = useState("");
	const [forgotOpen, setForgotOpen] = useState(false);
	const [recoveryUsername, setRecoveryUsername] = useState("");
	const [recoveryPin, setRecoveryPin] = useState("");
	const [newPassword, setNewPassword] = useState("");
	const [confirmPassword, setConfirmPassword] = useState("");
	const [resettingPassword, setResettingPassword] = useState(false);
	const [attemptState, setAttemptState] = useState<LoginAttemptState>({
		failedAttempts: 0,
		lockoutUntil: 0,
	});
	const [attemptStateLoaded, setAttemptStateLoaded] = useState(false);
	const [now, setNow] = useState(0);
	const [submitting, setSubmitting] = useState(false);
	const [credentialFormVersion, setCredentialFormVersion] = useState(0);
	const [inputsUnlocked, setInputsUnlocked] = useState(false);
	const isLocked = attemptState.lockoutUntil > now;
	const remainingAttempts = Math.max(
		0,
		MAX_LOGIN_ATTEMPTS - attemptState.failedAttempts,
	);

	useEffect(() => {
		const scrubRestoredCredentials = () => {
			setUsername("");
			setPassword("");
			setInputsUnlocked(false);
			if (usernameInputRef.current) usernameInputRef.current.value = "";
			if (passwordInputRef.current) passwordInputRef.current.value = "";
			setCredentialFormVersion((version) => version + 1);
		};
		const frame = window.requestAnimationFrame(scrubRestoredCredentials);
		const handlePageShow = (event: PageTransitionEvent) => {
			if (event.persisted) {
				window.requestAnimationFrame(scrubRestoredCredentials);
			}
		};
		window.addEventListener("pageshow", handlePageShow);
		return () => {
			window.cancelAnimationFrame(frame);
			window.removeEventListener("pageshow", handlePageShow);
		};
	}, []);

	useEffect(() => {
		const resetCredentials = () => {
			setUsername("");
			setPassword("");
			setInputsUnlocked(false);
			setCredentialFormVersion((version) => version + 1);
		};
		window.addEventListener("gardavolt:logout", resetCredentials);
		return () => {
			window.removeEventListener("gardavolt:logout", resetCredentials);
		};
	}, []);

	useEffect(() => {
		const timeout = window.setTimeout(() => {
			const saved = readLoginAttempts();
			const currentTime = Date.now();
			if (saved.lockoutUntil <= currentTime) {
				localStorage.removeItem(LOGIN_ATTEMPTS_KEY);
				setAttemptState({ failedAttempts: 0, lockoutUntil: 0 });
			} else {
				setAttemptState(saved);
			}
			setNow(currentTime);
			setAttemptStateLoaded(true);
		}, 0);
		return () => window.clearTimeout(timeout);
	}, []);

	useEffect(() => {
		if (!attemptStateLoaded || !attemptState.lockoutUntil) return;
		const interval = window.setInterval(() => {
			const currentTime = Date.now();
			setNow(currentTime);
			if (attemptState.lockoutUntil <= currentTime) {
				localStorage.removeItem(LOGIN_ATTEMPTS_KEY);
				setAttemptState({ failedAttempts: 0, lockoutUntil: 0 });
			}
		}, 250);
		return () => window.clearInterval(interval);
	}, [attemptState.lockoutUntil, attemptStateLoaded]);

	const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
		event.preventDefault();
		if (isLocked || submitting || !attemptStateLoaded) return;
		setSubmitting(true);
		try {
			await login(username, password);
			localStorage.removeItem(LOGIN_ATTEMPTS_KEY);
			setAttemptState({ failedAttempts: 0, lockoutUntil: 0 });
			toast.success(t.loginPage.signedIn);
			router.replace("/overview");
		} catch (error) {
			if (error instanceof ApiClientError && error.status === 401) {
				const failedAttempts = attemptState.failedAttempts + 1;
				if (failedAttempts >= MAX_LOGIN_ATTEMPTS) {
					const locked = {
						failedAttempts,
						lockoutUntil: Date.now() + DEFAULT_LOCKOUT_SECONDS * 1000,
					};
					localStorage.setItem(LOGIN_ATTEMPTS_KEY, JSON.stringify(locked));
					setAttemptState(locked);
					setNow(Date.now());
					toast.error(t.loginPage.lockoutReached);
				} else {
					const updated = { ...attemptState, failedAttempts };
					localStorage.setItem(LOGIN_ATTEMPTS_KEY, JSON.stringify(updated));
					setAttemptState(updated);
					toast.error(
						t.loginPage.attemptsRemaining.replace(
							"{{count}}",
							String(MAX_LOGIN_ATTEMPTS - failedAttempts),
						),
					);
				}
			} else if (error instanceof ApiClientError && error.status === 429) {
				const retryAfterSeconds =
					error.retryAfterSeconds ?? DEFAULT_LOCKOUT_SECONDS;
				const locked = {
					failedAttempts: MAX_LOGIN_ATTEMPTS,
					lockoutUntil: Date.now() + retryAfterSeconds * 1000,
				};
				localStorage.setItem(LOGIN_ATTEMPTS_KEY, JSON.stringify(locked));
				setAttemptState(locked);
				setNow(Date.now());
				toast.error(t.loginPage.lockoutReached);
			} else {
				toast.error(
					error instanceof Error
						? error.message
						: t.loginPage.signInUnavailable,
				);
			}
		} finally {
			setSubmitting(false);
		}
	};

	const handleResetPassword = async (event: FormEvent<HTMLFormElement>) => {
		event.preventDefault();
		if (newPassword !== confirmPassword) {
			toast.error(t.loginPage.passwordMismatch);
			return;
		}
		setResettingPassword(true);
		try {
			await resetPassword({
				username: recoveryUsername.trim(),
				recoveryPin,
				newPassword,
				confirmPassword,
			});
			toast.success(t.loginPage.resetPasswordSuccess);
			setForgotOpen(false);
			setUsername("");
			setPassword("");
			setRecoveryPin("");
			setNewPassword("");
			setConfirmPassword("");
		} catch (error) {
			toast.error(
				error instanceof Error
					? error.message
					: t.loginPage.resetPasswordFailed,
			);
		} finally {
			setResettingPassword(false);
		}
	};

	return (
		<main className="flex min-h-screen items-center justify-center bg-bg-primary p-5">
			<div className="w-full max-w-105">
				<div className="mb-7 flex items-center justify-between">
					<Link href="/" className="flex items-center gap-3">
						<Image
							src="/icon.svg"
							alt=""
							width={32}
							height={32}
							priority
							unoptimized
							className="h-8 w-8 shrink-0 rounded-lg"
						/>
						<span className="text-xs font-semibold tracking-[0.08em]">
							GardaVolt <span className="text-text-muted">BMS</span>
						</span>
					</Link>
					<StatusBadge status="online" label={t.loginPage.systemReady} />
				</div>
				<PanelCard padding="lg">
					<span className="flex h-10 w-10 items-center justify-center rounded-md border border-border-subtle bg-bg-elevated text-text-secondary">
						<LockKeyhole size={18} strokeWidth={1.75} />
					</span>
					<h1 className="mt-5 text-xl font-semibold tracking-[-0.02em]">
						{t.loginPage.title}
					</h1>
					<p className="mt-2 text-sm leading-6 text-text-secondary">
						{t.loginPage.description}
					</p>
					<form
						ref={loginFormRef}
						key={`${loginFormId}-${credentialFormVersion}`}
						className="mt-6 space-y-4"
						autoComplete="off"
						onSubmit={handleSubmit}
					>
						<input
							type="text"
							name="username"
							autoComplete="username"
							tabIndex={-1}
							aria-hidden="true"
							className="hidden"
						/>
						<input
							type="password"
							name="password"
							autoComplete="current-password"
							tabIndex={-1}
							aria-hidden="true"
							className="hidden"
						/>
						<label className="block space-y-2 text-xs font-medium text-text-secondary">
							{t.loginPage.username}
							<input
								type="text"
								name="gv_user_id"
								ref={usernameInputRef}
								required
								value={username}
								onChange={(event) => setUsername(event.target.value)}
								autoComplete="new-password"
								readOnly={!inputsUnlocked}
								onFocus={() => setInputsUnlocked(true)}
								onPointerDown={() => setInputsUnlocked(true)}
								className="h-10 w-full rounded-md border border-border-subtle bg-bg-primary px-3 text-sm text-text-primary outline-none placeholder:text-text-muted focus:border-border-active"
							/>
						</label>
						<PasswordInput
							id="login-password"
							name="gv_pass_secret"
							inputRef={passwordInputRef}
							label={t.loginPage.password}
							required
							value={password}
							onChange={(event) => setPassword(event.target.value)}
							autoComplete="new-password"
							readOnly={!inputsUnlocked}
							onFocus={() => setInputsUnlocked(true)}
							onPointerDown={() => setInputsUnlocked(true)}
							disabled={isLocked}
						/>
						{isLocked ? (
							<p
								role="status"
								aria-live="polite"
								className="rounded-md border border-signal-amber/20 bg-signal-amber/5 px-3 py-2 text-xs text-signal-amber/90"
							>
								{t.loginPage.accountLocked}{" "}
								<span className="font-telemetry tabular-nums">
									{formatCountdown(attemptState.lockoutUntil - now)}
								</span>
							</p>
						) : attemptState.failedAttempts > 0 ? (
							<p role="status" className="text-xs text-text-muted">
								{t.loginPage.attemptsRemaining.replace(
									"{{count}}",
									String(remainingAttempts),
								)}
							</p>
						) : null}
						<Button
							type="submit"
							variant="primary"
							className="w-full"
							disabled={isLocked || submitting || !attemptStateLoaded}
						>
							{t.loginPage.continue} <ArrowRight size={15} strokeWidth={1.75} />
						</Button>
					</form>
					<button
						type="button"
						onClick={() => setForgotOpen(true)}
						className="mt-3 w-full text-center text-xs text-text-muted underline-offset-4 hover:text-text-primary hover:underline"
					>
						{t.loginPage.forgotPassword}
					</button>
					<p className="mt-5 border-t border-border-subtle pt-4 text-center text-xs text-text-muted">
						{t.loginPage.accessNote}
					</p>
				</PanelCard>
				<p className="mt-5 text-center font-telemetry text-[10px] text-text-muted">
					{t.loginPage.console}
				</p>
			</div>
			<AnimatePresence>
				{forgotOpen && (
					<motion.div
						className="fixed inset-0 z-90 flex items-center justify-center bg-bg-primary/80 p-4"
						initial={{ opacity: 0 }}
						animate={{ opacity: 1 }}
						exit={{ opacity: 0 }}
						onMouseDown={(event) => {
							if (event.target === event.currentTarget) setForgotOpen(false);
						}}
					>
						<motion.section
							role="dialog"
							aria-modal="true"
							aria-labelledby="reset-password-title"
							initial={{ opacity: 0, scale: 0.97 }}
							animate={{ opacity: 1, scale: 1 }}
							exit={{ opacity: 0, scale: 0.98 }}
							transition={{ duration: 0.15, ease: "easeOut" }}
							className="w-full max-w-md rounded-lg border border-border-subtle bg-bg-surface p-5"
						>
							<div className="flex items-center justify-between gap-3">
								<h2
									id="reset-password-title"
									className="text-base font-semibold text-text-primary"
								>
									{t.loginPage.resetPasswordTitle}
								</h2>
								<button
									type="button"
									aria-label={t.loginPage.close}
									onClick={() => setForgotOpen(false)}
									className="flex h-8 w-8 shrink-0 items-center justify-center rounded border border-border-subtle text-text-muted hover:bg-bg-elevated hover:text-text-primary"
								>
									<X size={15} strokeWidth={1.75} />
								</button>
							</div>
							<form
								className="mt-4 space-y-3"
								onSubmit={(event) => void handleResetPassword(event)}
							>
								<label className="block space-y-1.5 text-xs font-medium text-text-secondary">
									{t.loginPage.username}
									<input
										required
										value={recoveryUsername}
										onChange={(event) =>
											setRecoveryUsername(event.target.value)
										}
										autoComplete="username"
										className="h-10 w-full rounded-md border border-border-subtle bg-bg-primary px-3 text-sm text-text-primary outline-none focus:border-border-active"
									/>
								</label>
								<label className="block space-y-1.5 text-xs font-medium text-text-secondary">
									{t.loginPage.recoveryPin}
									<input
										required
										inputMode="numeric"
										pattern="[0-9]{6}"
										maxLength={6}
										value={recoveryPin}
										onChange={(event) =>
											setRecoveryPin(
												event.target.value.replace(/\D/g, "").slice(0, 6),
											)
										}
										autoComplete="off"
										className="h-10 w-full rounded-md border border-border-subtle bg-bg-primary px-3 font-telemetry text-sm tabular-nums text-text-primary outline-none focus:border-border-active"
									/>
								</label>
								<PasswordInput
									id="reset-new-password"
									label={t.loginPage.newPassword}
									required
									minLength={8}
									value={newPassword}
									onChange={(event) => setNewPassword(event.target.value)}
									autoComplete="new-password"
								/>
								<PasswordInput
									id="reset-confirm-password"
									label={t.loginPage.confirmNewPassword}
									required
									minLength={8}
									value={confirmPassword}
									onChange={(event) => setConfirmPassword(event.target.value)}
									autoComplete="new-password"
								/>
								<p className="rounded-md border border-border-subtle bg-bg-primary px-3 py-2 text-xs leading-5 text-text-muted">
									{t.loginPage.recoveryHelp}
								</p>
								<div className="flex justify-end gap-2 pt-1">
									<Button
										type="button"
										variant="secondary"
										onClick={() => setForgotOpen(false)}
									>
										{t.loginPage.close}
									</Button>
									<Button
										type="submit"
										variant="primary"
										disabled={
											resettingPassword ||
											recoveryPin.length !== 6 ||
											newPassword.length < 8 ||
											newPassword !== confirmPassword
										}
									>
										{t.loginPage.resetPassword}
									</Button>
								</div>
							</form>
						</motion.section>
					</motion.div>
				)}
			</AnimatePresence>
		</main>
	);
}
