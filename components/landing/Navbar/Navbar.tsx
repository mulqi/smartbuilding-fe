import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { publicPages } from "@/lib";

export function Navbar() {
	return (
		<header className="border-b border-slate-200 bg-white">
			<div className="gv-wrap flex flex-wrap items-center justify-between gap-4 py-4">
				<Link
					className="flex items-center gap-2 text-xl font-extrabold tracking-tight"
					href="/"
					aria-label="GardaVolt, beranda"
				>
					<Image src="/icon.svg" alt="" width={34} height={34} className="rounded-lg" />
					GardaVolt
				</Link>
				<nav
					aria-label="Navigasi utama"
					className="order-last flex w-full justify-between gap-3 text-sm font-semibold text-slate-600 sm:order-none sm:w-auto sm:gap-7"
				>
					{Object.entries(publicPages).map(([path, { label }]) => (
						<Link key={path} href={path}>
							{label}
						</Link>
					))}
					<Link href="/#faq">FAQ</Link>
				</nav>
				<Link href="/login" className="gv-button">
					Masuk <ArrowUpRight size={16} />
				</Link>
			</div>
		</header>
	);
}
