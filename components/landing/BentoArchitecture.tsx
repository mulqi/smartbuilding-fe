import { MotionCard, Reveal } from "./MotionPrimitives";
import { ArchitectureDiagram } from "./assets/ArchitectureDiagram";
import { BuildingCutawaySvg } from "./assets/BuildingCutawaySvg";

export function BentoArchitecture() {
	return (
		<section className="landing-section landing-bento-section" id="architecture" aria-labelledby="architecture-title">
			<div className="landing-container">
				<Reveal className="landing-section-heading landing-bento-heading">
					<span className="landing-section-kicker">Edge to cloud</span>
					<h2 id="architecture-title">A bidirectional operations path for each building system</h2>
				</Reveal>
				<div className="landing-bento-grid">
					<MotionCard className="landing-bento-card landing-bento-wide">
						<div className="landing-bento-copy">
							<span className="landing-bento-index">01 / NETWORK PIPELINE</span>
							<h3>ESP32-to-Cloud Bidirectional IoT Pipeline</h3>
							<p>
								Node telemetry and device updates flow through REST and Socket.IO
								integration points to the operator console.
							</p>
						</div>
						<ArchitectureDiagram />
					</MotionCard>

					<div className="landing-bento-side">
						<MotionCard className="landing-bento-card landing-bento-cutaway">
							<div className="landing-bento-copy">
								<span className="landing-bento-index">02 / SITE TOPOLOGY</span>
								<h3>Custom Floor Cutaway</h3>
							</div>
							<BuildingCutawaySvg />
						</MotionCard>
						<MotionCard className="landing-bento-card landing-bento-audit">
							<div>
								<span className="landing-bento-index">03 / GOVERNANCE</span>
								<h3>Audit &amp; Role Governance</h3>
							</div>
							<div className="landing-role-list" aria-label="GardaVolt roles">
								<span>SUPER_ADMIN</span>
								<span>BUILDING_ADMIN</span>
								<span>OPERATOR</span>
							</div>
						</MotionCard>
					</div>
				</div>
			</div>
		</section>
	);
}
