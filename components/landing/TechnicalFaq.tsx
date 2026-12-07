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
						Gambaran sistem
					</span>
					<h2 id="technical-title" className="mt-3 mb-3.5 text-[clamp(34px,4vw,48px)] font-semibold leading-[1.06] tracking-[-0.035em] text-slate-50">
						Pembagian peran yang jelas
					</h2>
					<p className="max-w-135 text-[13px] leading-[1.75] text-slate-400">
						Dashboard web menampilkan kendali dan status perangkat. Layanan backend menangani operasi API dan konektivitas perangkat, sedangkan node ESP32 terhubung ke perangkat relay. Protokol dan perilaku di lokasi mengikuti penerapan masing-masing.
					</p>
					<ul className="mt-6 space-y-3 text-xs leading-[1.75] text-slate-300">
						<li><strong className="text-white">Dashboard:</strong> antarmuka operator melalui peramban</li>
						<li><strong className="text-white">Backend/API:</strong> lapisan layanan dan integrasi perangkat</li>
						<li><strong className="text-white">Node ESP32:</strong> perangkat tepi yang terhubung ke panel relay</li>
					</ul>
					<p className="mt-4 text-[10px] text-[#73849A]">Gambaran ilustratif; periksa pengawatan, perilaku firmware, dan keselamatan listrik di setiap lokasi.</p>
				</Reveal>

				<Reveal>
					<span className="mb-3 block font-mono text-[9px] font-extrabold tracking-[0.11em] text-sky-400 uppercase">
						Tanya jawab teknis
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
