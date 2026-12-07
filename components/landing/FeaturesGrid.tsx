import { MotionCard, Reveal } from "./MotionPrimitives";
import { marketingAdvantages } from "@/lib";

function TechnicalIcon({
	name,
}: {
	name: "relay" | "schedule" | "rbac" | "switch" | "energy" | "floor";
}) {
	const paths = {
		relay: (
			<>
				<rect x="3" y="5" width="18" height="14" rx="2" />
				<path d="M7 9h3m4 0h3M7 15h10M9 5V2m6 3V2" />
			</>
		),
		schedule: (
			<>
				<circle cx="12" cy="12" r="8" />
				<path d="M12 7v5l4 2M8 2v3m8-3v3" />
			</>
		),
		rbac: (
			<>
				<circle cx="9" cy="8" r="3" />
				<path d="M3 20v-2a6 6 0 0 1 12 0v2m2-13v5m-2-2h4" />
			</>
		),
		switch: (
			<>
				<rect x="3" y="6" width="18" height="12" rx="2" />
				<path d="M8 12h8m-3-3 3 3-3 3" />
			</>
		),
		energy: (
			<>
				<path d="M13 2 5 13h6l-1 9 9-12h-6V2Z" />
			</>
		),
		floor: (
			<>
				<path d="M3 19h18M5 19V9l7-4 7 4v10M8 19v-6h8v6M9 9h6" />
			</>
		),
	};

	return (
		<span
			className="inline-flex h-10 w-10 items-center justify-center rounded-md border border-sky-400/20 bg-sky-400/6 text-sky-400"
			aria-hidden="true"
		>
			<svg
				className="h-5.25 w-5.25"
				viewBox="0 0 24 24"
				fill="none"
				stroke="currentColor"
				strokeWidth="1.5"
				strokeLinecap="round"
				strokeLinejoin="round"
			>
				{paths[name]}
			</svg>
		</span>
	);
}

const features = [
	{
		name: "relay" as const,
		title: "Multi-Channel Relay Control",
		description:
			"Switch configured relay channels across ESP32 nodes, with total port capacity and rated and active wattage visibility.",
	},
	{
		name: "schedule" as const,
		title: "Automated Cron Schedules",
		description:
			"Set day-of-week rules and strict 24-hour ON and OFF times for lighting and power-outlet devices.",
	},
	{
		name: "rbac" as const,
		title: "Multi-Building & RBAC",
		description:
			"Separate SUPER_ADMIN, BUILDING_ADMIN, and OPERATOR scopes across building and user operations.",
	},
	{
		name: "switch" as const,
		title: "Source-Aware State Audit",
		description:
			"Review activity records containing state, timestamp, source, and notes supplied by the backend integration.",
	},
	{
		name: "energy" as const,
		title: "Hourly Energy Telemetry",
		description:
			"Inspect hourly energy aggregates with average wattage, energy in Wh, and converted kWh totals.",
	},
	{
		name: "floor" as const,
		title: "Custom Floor Topology",
		description:
			"Configure arbitrary building floor names such as Basement, Lobby, Rooftop, or Floor 1 through N.",
	},
];

export function FeaturesGrid() {
	return (
		<section
			className="border-b border-white/8 py-16 md:py-24"
			id="capabilities"
			aria-labelledby="capabilities-title"
		>
			<div className="mx-auto w-[min(1180px,calc(100%-32px))] md:w-[min(1180px,calc(100%-48px))]">
				<Reveal className="mb-8 grid grid-cols-1 items-end gap-7 md:grid-cols-[minmax(0,1.35fr)_minmax(280px,0.65fr)] md:gap-11">
					<div>
						<span className="mb-3 block font-mono text-[9px] font-extrabold tracking-[0.11em] text-sky-400 uppercase">
							Platform capabilities
						</span>
						<h2
							id="capabilities-title"
							className="max-w-190 text-[clamp(34px,4.2vw,52px)] font-semibold leading-[1.06] tracking-[-0.035em] text-slate-50 text-balance"
						>
							Keunggulan Sistem GardaVolt
						</h2>
					</div>
					<p className="mb-0.5 text-[13px] leading-[1.75] text-slate-400">
						Facility operations connected from controller node status to
						scheduled actions and hourly energy records.
					</p>
				</Reveal>

				<div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
					{marketingAdvantages.map((feature, index) => (
						<MotionCard
							className="min-h-52.5 rounded-lg border border-white/8 bg-[#0D131D] p-5.5 transition-colors duration-200 hover:border-sky-400/35 hover:bg-[#0F1723]"
							key={feature.title}
							style={{ transitionDelay: `${index * 80}ms` }}
						>
							<TechnicalIcon name={features[index]?.name ?? "floor"} />
							<h3 className="mt-4.75 mb-2.25 text-[15px] font-bold tracking-tight text-slate-50">
								{feature.title}
							</h3>
							<p className="text-xs leading-[1.75] text-slate-400">
								{feature.description}
							</p>
						</MotionCard>
					))}
				</div>
			</div>
		</section>
	);
}
