"use client";

import { useEffect, useState, type FormEvent } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight, LockKeyhole } from "lucide-react";
import { toast } from "sonner";
import { Button, PanelCard, PasswordInput, StatusBadge } from "@/components";
import { TRANSLATIONS } from "@/lib";
import { ApiClientError } from "@/services/apiClient";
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
	const locale = useUiStore((state) => state.locale);
	const login = useAuthStore((state) => state.login);
	const t = TRANSLATIONS[locale];
	const [email, setEmail] = useState("admin@gardavolt.id");
	const [password, setPassword] = useState("");
	const [attemptState, setAttemptState] = useState<LoginAttemptState>({
		failedAttempts: 0,
		lockoutUntil: 0,
	});
	const [attemptStateLoaded, setAttemptStateLoaded] = useState(false);
	const [now, setNow] = useState(0);
	const [submitting, setSubmitting] = useState(false);
	const isLocked = attemptState.lockoutUntil > now;
	const remainingAttempts = Math.max(
		0,
		MAX_LOGIN_ATTEMPTS - attemptState.failedAttempts,
	);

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
			await login(email, password);
			localStorage.removeItem(LOGIN_ATTEMPTS_KEY);
			setAttemptState({ failedAttempts: 0, lockoutUntil: 0 });
			toast.success(t.loginPage.signedIn);
			router.replace("/");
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
					<form className="mt-6 space-y-4" onSubmit={handleSubmit}>
						<label className="block space-y-2 text-xs font-medium text-text-secondary">
							{t.loginPage.email}
							<input
								type="email"
								required
								value={email}
								onChange={(event) => setEmail(event.target.value)}
								autoComplete="username"
								placeholder={t.loginPage.emailPlaceholder}
								className="h-10 w-full rounded-md border border-border-subtle bg-bg-primary px-3 text-sm text-text-primary outline-none placeholder:text-text-muted focus:border-border-active"
							/>
						</label>
						<PasswordInput
							id="login-password"
							label={t.loginPage.password}
							required
							value={password}
							onChange={(event) => setPassword(event.target.value)}
							autoComplete="current-password"
							placeholder={t.loginPage.passwordPlaceholder}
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
							{t.loginPage.continue}{" "}
							<ArrowRight size={15} strokeWidth={1.75} />
						</Button>
					</form>
					{process.env.NEXT_PUBLIC_USE_MOCK !== "false" && (
						<p className="mt-4 text-xs leading-5 text-text-muted">
							{t.loginPage.demoHint}
						</p>
					)}
					<p className="mt-5 border-t border-border-subtle pt-4 text-center text-xs text-text-muted">
						{t.loginPage.accessNote}
					</p>
				</PanelCard>
				<p className="mt-5 text-center font-telemetry text-[10px] text-text-muted">
					{t.loginPage.console}
				</p>
			</div>
		</main>
	);
}
