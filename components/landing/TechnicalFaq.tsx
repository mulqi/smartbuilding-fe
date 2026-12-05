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
		<section
			className="border-b border-white/8 bg-[#06090E] py-16 md:py-24"
			id="hardware"
			aria-labelledby="technical-title"
		>
			<div className="mx-auto grid w-[min(1180px,calc(100%-32px))] grid-cols-1 gap-7 md:w-[min(1180px,calc(100%-48px))] lg:grid-cols-[minmax(0,0.9fr)_minmax(380px,1.1fr)] lg:gap-16">
				<Reveal>
					<span className="mb-3 block font-mono text-[9px] font-extrabold tracking-[0.11em] text-sky-400 uppercase">
						Hardware &amp; MQTT
					</span>
					<h2
						id="technical-title"
						className="mt-3 mb-3.5 text-[clamp(34px,4vw,48px)] font-semibold leading-[1.06] tracking-[-0.035em] text-slate-50"
					>
						Transparent controller integration
					</h2>
					<p className="max-w-135 text-[13px] leading-[1.75] text-slate-400">
						The frontend defines the operator-facing MQTT route contract while
						leaving broker transport and firmware delivery to the deployed
						backend.
					</p>

					<div
						className="mt-6 overflow-hidden rounded-lg border border-white/8 bg-[#0D131D]"
						aria-label="Example relay topic structure"
					>
						{[
							{
								label: "Broker endpoint",
								value: "gardavolt.tech:1883",
							},
							{
								label: "Command topic",
								value: "gardavolt/{hardwareUid}/ch{channel}/command",
							},
							{
								label: "Realtime envelope",
								value: "device.updated / node.status / telemetry.updated",
							},
						].map((row) => (
							<div
								key={row.label}
								className="grid min-h-13 grid-cols-1 items-center gap-1.5 border-b border-white/8 px-3.5 py-2.5 last:border-b-0 sm:grid-cols-[130px_minmax(0,1fr)] sm:gap-3.5"
							>
								<span className="text-[10px] text-slate-400">{row.label}</span>
								<code className="break-all font-mono text-[10px] tabular-nums text-sky-300">
									{row.value}
								</code>
							</div>
						))}
					</div>

					<p className="mt-3 text-[10px] text-[#73849A]">
						Broker endpoint, TLS settings, credentials, and physical-switch
						firmware must be verified for each deployment.
					</p>
				</Reveal>

				<Reveal>
					<span className="mb-3 block font-mono text-[9px] font-extrabold tracking-[0.11em] text-sky-400 uppercase">
						Technical FAQ
					</span>
					<div className="border-t border-white/8">
						{faqs.map((faq, index) => {
							const open = openIndex === index;
							return (
								<article
									className="border-b border-white/8"
									key={faq.question}
								>
									<h3>
										<button
											type="button"
											className="flex min-h-17 w-full cursor-pointer items-center justify-between gap-5 bg-transparent p-0 text-left text-[13px] font-bold text-slate-50"
											aria-expanded={open}
											onClick={() => setOpenIndex(open ? -1 : index)}
										>
											<span>{faq.question}</span>
											<span
												className="font-mono text-lg text-sky-400"
												aria-hidden="true"
											>
												{open ? "−" : "+"}
											</span>
										</button>
									</h3>
									<div
										className={`grid transition-[grid-template-rows,opacity] duration-200 ${
											open
												? "grid-rows-[1fr] opacity-100"
												: "grid-rows-[0fr] opacity-0"
										}`}
									>
										<p
											className={`min-h-0 overflow-hidden text-xs leading-[1.75] text-slate-400 ${
												open ? "pr-9 pb-4.5" : ""
											}`}
										>
											{faq.answer}
										</p>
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
