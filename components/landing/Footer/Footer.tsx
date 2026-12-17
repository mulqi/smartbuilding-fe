import Link from "next/link";
export function Footer() {
	return (
		<footer className="border-t border-slate-200 bg-slate-50">
			<div className="gv-wrap flex flex-wrap items-center justify-between gap-6 py-8 text-sm">
				<Link className="font-bold" href="/">
					GardaVolt BMS
				</Link>
				<Link className="gv-link" href="/login">
					Masuk ke dasbor
				</Link>
			</div>
		</footer>
	);
}
