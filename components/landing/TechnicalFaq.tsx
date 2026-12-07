"use client";

import { useState } from "react";
import { Reveal } from "./MotionPrimitives";
import { faqPageSchema, marketingFaqs, serializeJsonLd } from "@/lib";

export function TechnicalFaq() {
	const [openIndex, setOpenIndex] = useState(0);

	return (
		<>
		<script type="application/ld+json" dangerouslySetInnerHTML={{ __html: serializeJsonLd(faqPageSchema()) }} />
		<section
			className="border-b border-white/8 bg-[#06090E] py-16 md:py-24"
			id="hardware"
			aria-labelledby="technical-title"
		>
			<div className="mx-auto grid w-[min(1180px,calc(100%-32px))] grid-cols-1 gap-7 md:w-[min(1180px,calc(100%-48px))] lg:grid-cols-[minmax(0,0.9fr)_minmax(380px,1.1fr)] lg:gap-16">
				<Reveal>
					<span className="mb-3 block font-mono text-[9px] font-extrabold tracking-[0.11em] text-sky-400 uppercase">
						System overview
					</span>
					<h2 id="technical-title" className="mt-3 mb-3.5 text-[clamp(34px,4vw,48px)] font-semibold leading-[1.06] tracking-[-0.035em] text-slate-50">
						Clear roles across the system
					</h2>
					<p className="max-w-135 text-[13px] leading-[1.75] text-slate-400">
						The web dashboard presents controls and device status. Backend services handle API operations and device connectivity, while ESP32 nodes interface with relay hardware. Protocol and field behavior depend on deployment.
					</p>
					<ul className="mt-6 space-y-3 text-xs leading-[1.75] text-slate-300">
						<li><strong className="text-white">Dashboard:</strong> browser-based operator interface</li>
						<li><strong className="text-white">Backend/API:</strong> service and device integration layer</li>
						<li><strong className="text-white">ESP32 nodes:</strong> edge hardware connected to relay panels</li>
					</ul>
					<p className="mt-4 text-[10px] text-[#73849A]">Illustrative overview; verify wiring, firmware behavior, and electrical safety at each site.</p>
				</Reveal>

				<Reveal>
					<span className="mb-3 block font-mono text-[9px] font-extrabold tracking-[0.11em] text-sky-400 uppercase">
						Technical FAQ
					</span>
					<div className="border-t border-white/8">
						{marketingFaqs.map((faq, index) => {
							const open = openIndex === index;
							return (
								<article className="border-b border-white/8" key={faq.question}>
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
		</>
	);
}
