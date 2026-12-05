import { Reveal } from "./MotionPrimitives";

const domains = [
	{ name: "Smart Lighting", code: "LIGHTING", active: true },
	{ name: "Power Outlets", code: "POWER_OUTLET", active: true },
	{ name: "HVAC Automation", code: "PHASE 2", active: false },
	{ name: "Facility Security", code: "PHASE 2", active: false },
];

export function DomainStrip() {
	return (
		<section
			className="border-b border-white/8 bg-[#080C12] py-17.5 text-center"
			aria-labelledby="domains-title"
		>
			<div className="mx-auto w-[min(1180px,calc(100%-32px))] md:w-[min(1180px,calc(100%-48px))]">
				<Reveal>
					<h2
						id="domains-title"
						className="mx-auto mb-7 text-[clamp(25px,3.2vw,38px)] font-semibold tracking-[-0.035em] text-slate-50"
					>
						One building operations surface across every domain
					</h2>
					<div
						className="grid grid-cols-1 overflow-hidden rounded-lg border border-white/8 sm:grid-cols-2 lg:grid-cols-4"
						aria-label="GardaVolt system domains"
					>
						{domains.map((domain) => (
							<div
								className="grid min-h-23 grid-cols-[auto_1fr] content-center items-center gap-x-2.5 border-b border-white/8 p-4 text-left last:border-b-0 sm:odd:border-r sm:nth-last-[-n+2]:border-b-0 lg:border-r lg:border-b-0 lg:last:border-r-0"
								key={domain.name}
							>
								<span
									className={`row-span-2 h-1.75 w-1.75 rounded-full ${
										domain.active
											? "bg-sky-400 shadow-[0_0_12px_rgba(56,189,248,0.4)]"
											: "bg-amber-500"
									}`}
									aria-hidden="true"
								/>
								<span className="text-xs font-bold text-slate-50">
									{domain.name}
								</span>
								<code className="mt-1 font-mono text-[8px] tracking-[0.06em] text-slate-400">
									{domain.code}
								</code>
							</div>
						))}
					</div>
				</Reveal>
			</div>
		</section>
	);
}
