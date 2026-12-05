"use client";

import { useState } from "react";
import { Reveal } from "./MotionPrimitives";

const faqs = [
	{
		question: "How do ESP32 nodes integrate with GardaVolt?",
		answer:
			"Devices are registered against a controller node with a hardware UID, floor, room zone, relay channel, and rated wattage. The frontend sends control operations through the service layer and renders realtime device and node events through Socket.IO. The firmware-to-broker topology is deployment-specific.",
	},
	{
		question: "How do physical wall switches behave during internet outages?",
		answer:
			"The repository exposes source-aware activity records and realtime state reconciliation, but it does not implement or verify a specific wall-switch firmware failsafe. Local switch behavior must be confirmed against the installed ESP32 firmware and wiring.",
	},
	{
		question: "Can one console manage many buildings and custom floors?",
		answer:
			"Yes. Buildings include their own floor-name arrays and timezone, while devices and controller nodes are scoped to a building and floor string. Common names include Basement, Lobby, Rooftop, and Floor 1.",
	},
	{
		question: "How is hourly energy telemetry logged?",
		answer:
			"The telemetry API provides hourly records with recorded hour, average wattage, energy in Wh, and converted kWh. Activity logs include state, source, note, timestamp, and a reference to the affected device.",
	},
];

export function TechnicalFaq() {
	const [openIndex, setOpenIndex] = useState(0);

	return (
		<section className="landing-section landing-technical" id="hardware" aria-labelledby="technical-title">
			<div className="landing-container landing-technical-grid">
				<Reveal className="landing-mqtt-panel">
					<span className="landing-section-kicker">Hardware &amp; MQTT</span>
					<h2 id="technical-title">Transparent controller integration</h2>
					<p>
						The frontend defines the operator-facing MQTT route contract while
						leaving broker transport and firmware delivery to the deployed backend.
					</p>
					<div className="landing-code-panel" aria-label="Example relay topic structure">
						<div>
							<span>Broker endpoint</span>
							<code>gardavolt.tech:1883</code>
						</div>
						<div>
							<span>Command topic</span>
							<code>gardavolt/&#123;hardwareUid&#125;/ch&#123;channel&#125;/command</code>
						</div>
						<div>
							<span>Realtime envelope</span>
							<code>device.updated / node.status / telemetry.updated</code>
						</div>
					</div>
					<p className="landing-technical-note">
						Broker endpoint, TLS settings, credentials, and physical-switch firmware
						must be verified for each deployment.
					</p>
				</Reveal>

				<Reveal className="landing-faq">
					<span className="landing-section-kicker">Technical FAQ</span>
					<div className="landing-faq-list">
						{faqs.map((faq, index) => {
							const open = openIndex === index;
							return (
								<article className="landing-faq-item" key={faq.question}>
									<h3>
										<button
											type="button"
											aria-expanded={open}
											onClick={() => setOpenIndex(open ? -1 : index)}
										>
											<span>{faq.question}</span>
											<span aria-hidden="true">{open ? "−" : "+"}</span>
										</button>
									</h3>
									<div className={`landing-faq-answer ${open ? "is-open" : ""}`}>
										<p>{faq.answer}</p>
									</div>
								</article>
							);
						})}
					</div>
				</Reveal>
			</div>
		</section>
	);
}
