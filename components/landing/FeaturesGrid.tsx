import { MotionCard, Reveal } from "./MotionPrimitives";

function TechnicalIcon({ name }: { name: "relay" | "schedule" | "rbac" | "switch" | "energy" | "floor" }) {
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
		<span className="landing-feature-icon" aria-hidden="true">
			<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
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
		<section className="landing-section" id="capabilities" aria-labelledby="capabilities-title">
			<div className="landing-container">
				<Reveal className="landing-section-heading landing-section-heading-split">
					<div>
						<span className="landing-section-kicker">Platform capabilities</span>
						<h2 id="capabilities-title">Enterprise IoT BMS Capabilities Built for Multi-Floor Facilities</h2>
					</div>
					<p>
						Facility operations connected from controller node status to scheduled
						actions and hourly energy records.
					</p>
				</Reveal>
				<div className="landing-feature-grid">
					{features.map((feature, index) => (
						<MotionCard
							className="landing-feature-card"
							key={feature.title}
							style={{ transitionDelay: `${index * 80}ms` }}
						>
							<TechnicalIcon name={feature.name} />
							<h3>{feature.title}</h3>
							<p>{feature.description}</p>
						</MotionCard>
					))}
				</div>
			</div>
		</section>
	);
}
