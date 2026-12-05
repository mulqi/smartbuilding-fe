import { MotionCard, Reveal } from "./MotionPrimitives";
import { ArchitectureDiagram } from "./assets/ArchitectureDiagram";
import { BuildingCutawaySvg } from "./assets/BuildingCutawaySvg";

export function BentoArchitecture() {
	return (
		<section
			className="border-b border-white/[0.08] bg-[#080C12] py-16 md:py-24"
			id="architecture"
			aria-labelledby="architecture-title"
		>
			<div className="mx-auto w-[min(1180px,calc(100%-32px))] md:w-[min(1180px,calc(100%-48px))]">
				<Reveal className="mb-8 max-w-[780px] md:mb-9">
					<span className="mb-3 block font-mono text-[10px] font-extrabold tracking-[0.11em] text-sky-400 uppercase">
						Edge to cloud
					</span>
					<h2
						id="architecture-title"
						className="text-[clamp(32px,4.2vw,52px)] font-semibold leading-[1.06] tracking-[-0.035em] text-slate-50 text-balance"
					>
						A bidirectional operations path for each building system
					</h2>
				</Reveal>

				<div className="grid grid-cols-1 gap-3 lg:grid-cols-[minmax(0,1.5fr)_minmax(320px,0.5fr)]">
					{/* Card 01: Wide IoT Pipeline */}
					<MotionCard className="flex flex-col justify-between overflow-hidden rounded-lg border border-white/[0.08] bg-[#0D131D] transition-colors duration-200 hover:border-sky-400/35">
						<div className="p-5 md:p-6">
							<span className="font-mono text-[9px] font-extrabold tracking-[0.1em] text-amber-500 uppercase">
								01 / NETWORK PIPELINE
							</span>
							<h3 className="mt-2 mb-2 text-base font-bold tracking-[-0.025em] text-slate-50 md:text-[17px]">
								ESP32-to-Cloud Bidirectional IoT Pipeline
							</h3>
							<p className="max-w-[630px] text-xs leading-[1.7] text-slate-400">
								Node telemetry and device updates flow through REST and
								Socket.IO integration points to the operator console.
							</p>
						</div>

						<div className="mx-3.5 mb-3.5 overflow-hidden rounded-md border border-white/[0.05] bg-[#091019] p-2">
							<ArchitectureDiagram />
						</div>
					</MotionCard>

					{/* Right Column: Card 02 & Card 03 */}
					<div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-1 lg:grid-rows-[minmax(0,1.25fr)_auto]">
						{/* Card 02: Floor Cutaway */}
						<MotionCard className="flex flex-col justify-between overflow-hidden rounded-lg border border-white/[0.08] bg-[#0D131D] transition-colors duration-200 hover:border-sky-400/35">
							<div className="px-5 pt-5 pb-2 md:px-6 md:pt-6">
								<span className="font-mono text-[9px] font-extrabold tracking-[0.1em] text-amber-500 uppercase">
									02 / SITE TOPOLOGY
								</span>
								<h3 className="mt-2 text-base font-bold tracking-[-0.025em] text-slate-50 md:text-[17px]">
									Custom Floor Cutaway
								</h3>
							</div>

							<div className="px-2.5 pb-2.5">
								<BuildingCutawaySvg />
							</div>
						</MotionCard>

						{/* Card 03: Governance */}
						<MotionCard className="flex flex-col justify-between overflow-hidden rounded-lg border border-white/[0.08] bg-[#0D131D] p-5 transition-colors duration-200 hover:border-sky-400/35">
							<div>
								<span className="font-mono text-[9px] font-extrabold tracking-[0.1em] text-amber-500 uppercase">
									03 / GOVERNANCE
								</span>
								<h3 className="mt-2 text-base font-bold tracking-[-0.025em] text-slate-50 md:text-[17px]">
									Audit &amp; Role Governance
								</h3>
							</div>

							<div
								className="mt-4 grid grid-cols-3 gap-1.5"
								aria-label="GardaVolt roles"
							>
								<span className="rounded border border-white/[0.08] bg-white/[0.02] px-1.5 py-2 text-center font-mono text-[8px] font-semibold text-slate-300">
									SUPER_ADMIN
								</span>
								<span className="rounded border border-white/[0.08] bg-white/[0.02] px-1.5 py-2 text-center font-mono text-[8px] font-semibold text-slate-300">
									BUILDING_ADMIN
								</span>
								<span className="rounded border border-white/[0.08] bg-white/[0.02] px-1.5 py-2 text-center font-mono text-[8px] font-semibold text-slate-300">
									OPERATOR
								</span>
							</div>
						</MotionCard>
					</div>
				</div>
			</div>
		</section>
	);
}
