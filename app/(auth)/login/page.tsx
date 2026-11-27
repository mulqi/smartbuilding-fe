"use client";

import Link from "next/link";
import { Activity, ArrowRight, LockKeyhole } from "lucide-react";
import { toast } from "sonner";
import { Button, PanelCard, StatusBadge } from "@/components";
import { TRANSLATIONS } from "@/lib";
import { useUiStore } from "@/store";

export default function LoginPage() {
	const locale = useUiStore((state) => state.locale);
	const t = TRANSLATIONS[locale];

	return (
		<main className="flex min-h-screen items-center justify-center bg-bg-primary p-5">
			<div className="w-full max-w-105">
				<div className="mb-7 flex items-center justify-between">
					<Link href="/" className="flex items-center gap-3">
						<span className="flex h-9 w-9 items-center justify-center rounded-md border border-border-active bg-bg-surface text-accent-primary">
							<Activity size={18} strokeWidth={1.75} />
						</span>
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
						className="mt-6 space-y-4"
						onSubmit={(event) => {
							event.preventDefault();
							toast.info(t.loginPage.authUnavailable);
						}}
					>
						<label className="block space-y-2 text-xs font-medium text-text-secondary">
							{t.loginPage.email}
							<input
								type="email"
								required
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
