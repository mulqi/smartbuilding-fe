"use client";

import { useState, type FormEvent } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight, LockKeyhole } from "lucide-react";
import { toast } from "sonner";
import { Button, PanelCard, StatusBadge } from "@/components";
import { TRANSLATIONS } from "@/lib";
import { useAuthStore, useUiStore } from "@/store";

export default function LoginPage() {
	const router = useRouter();
	const locale = useUiStore((state) => state.locale);
	const login = useAuthStore((state) => state.login);
	const t = TRANSLATIONS[locale];
	const [email, setEmail] = useState("admin@gardavolt.id");
	const [password, setPassword] = useState("");
	const usesLiveBackend = process.env.NEXT_PUBLIC_USE_MOCK === "false";

	const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
		event.preventDefault();
		try {
			if (!(await login(email, password))) {
				toast.error(t.loginPage.signInFailed);
				return;
			}
			toast.success(t.loginPage.signedIn);
			router.replace("/");
		} catch {
			toast.error(t.loginPage.signInUnavailable);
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
						<label className="block space-y-2 text-xs font-medium text-text-secondary">
							{t.loginPage.password}
							<input
								type="password"
								required
								value={password}
								onChange={(event) => setPassword(event.target.value)}
								autoComplete="current-password"
								placeholder={t.loginPage.passwordPlaceholder}
								className="h-10 w-full rounded-md border border-border-subtle bg-bg-primary px-3 text-sm text-text-primary outline-none placeholder:text-text-muted focus:border-border-active"
							/>
						</label>
						<Button type="submit" variant="primary" className="w-full">
							{t.loginPage.continue}{" "}
							<ArrowRight size={15} strokeWidth={1.75} />
						</Button>
					</form>
					<p className="mt-4 text-xs leading-5 text-text-muted">
						{t.loginPage.demoHint}
					</p>
					{usesLiveBackend && (
						<p className="mt-3 rounded-md border border-signal-amber/20 bg-signal-amber/5 px-3 py-2 text-xs leading-5 text-signal-amber/90">
							{t.loginPage.frontendOnlySession}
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
