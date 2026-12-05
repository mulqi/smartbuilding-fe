import { Reveal } from "./MotionPrimitives";

const domains = [
	{ name: "Smart Lighting", code: "LIGHTING", active: true },
	{ name: "Power Outlets", code: "POWER_OUTLET", active: true },
	{ name: "HVAC Automation", code: "PHASE 2", active: false },
	{ name: "Facility Security", code: "PHASE 2", active: false },
];

export function DomainStrip() {
	return (
		<section className="landing-domain-strip" aria-labelledby="domains-title">
			<div className="landing-container">
				<Reveal>
					<h2 id="domains-title">One building operations surface across every domain</h2>
					<div className="landing-domain-list" aria-label="GardaVolt system domains">
						{domains.map((domain) => (
							<div className="landing-domain-item" key={domain.name}>
								<span className={`landing-domain-dot ${domain.active ? "is-active" : ""}`} aria-hidden="true" />
								<span>{domain.name}</span>
								<code>{domain.code}</code>
							</div>
						))}
					</div>
				</Reveal>
			</div>
		</section>
	);
}
