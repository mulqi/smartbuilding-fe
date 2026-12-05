const floors = [
	{ name: "ROOFTOP", note: "MECHANICAL / FUTURE", active: false },
	{ name: "FLOOR 2", note: "LIGHTING / RELAY", active: true },
	{ name: "FLOOR 1", note: "LIGHTING / POWER", active: true },
	{ name: "LOBBY", note: "LIGHTING / ZONE", active: true },
	{ name: "BASEMENT", note: "HVAC / SECURITY · PHASE 2", active: false },
];

export function BuildingCutawaySvg() {
	return (
		<div className="w-full">
			<svg
				className="h-auto w-full select-none"
				viewBox="0 0 680 520"
				role="img"
				aria-labelledby="building-svg-title building-svg-description"
			>
				<title id="building-svg-title">Custom floor building elevation</title>
				<desc id="building-svg-description">
					Five configurable building levels with active lighting and power
					zones, and roadmap HVAC and security modules.
				</desc>

				{/* Outer Architectural Frame */}
				<path
					d="M48 53h584M48 53l28-28h526l30 28"
					fill="none"
					stroke="#334155"
					strokeWidth="1.5"
				/>
				<path
					d="M85 62v420m510-420v420"
					fill="none"
					stroke="#475569"
					strokeWidth="2"
				/>
				<path
					d="M62 482h556M75 491h530"
					fill="none"
					stroke="#475569"
					strokeWidth="2"
				/>
				<path
					d="M80 53 340 30l260 23"
					fill="none"
					stroke="#334155"
					strokeWidth="1"
				/>

				{floors.map((floor, index) => {
					const y = 73 + index * 80;
					return (
						<g
							className="transition-opacity duration-200 hover:opacity-95"
							key={floor.name}
						>
							{/* Floor Slab Container */}
							<rect
								x="88"
								y={y}
								width="504"
								height="72"
								rx="3"
								fill={floor.active ? "#111A28" : "#0B111B"}
								stroke={floor.active ? "#334155" : "#1E293B"}
								strokeWidth="1.2"
							/>
							{/* Floor Sub-line */}
							<path
								d={`M88 ${y + 61}h504`}
								stroke={floor.active ? "#1E293B" : "#141D2B"}
							/>

							{/* Left Window Bay */}
							<rect
								x="117"
								y={y + 15}
								width="82"
								height="40"
								rx="2"
								fill={floor.active ? "#162234" : "#090E17"}
								stroke={floor.active ? "#F59E0B" : "#1E293B"}
								strokeOpacity={floor.active ? "0.45" : "1"}
							/>
							<path
								d={`M128 ${y + 18}v34m26-34v34m26-34v34`}
								stroke={floor.active ? "#F59E0B" : "#1E293B"}
								strokeOpacity={floor.active ? "0.2" : "1"}
							/>

							{/* Center Shaft / Panel */}
							<rect
								x="228"
								y={y + 16}
								width="39"
								height="38"
								rx="2"
								fill={floor.active ? "#162234" : "#090E17"}
								stroke="#293548"
							/>
							<path d={`M247 ${y + 16}v38`} stroke="#1E293B" />

							{/* Electrical Bus Line & Node Indicator */}
							<path
								d={`M268 ${y + 35}h25v-12h18v23h24`}
								fill="none"
								stroke={floor.active ? "#F59E0B" : "#475569"}
								strokeWidth="1.6"
							/>
							<circle
								cx="336"
								cy={y + 46}
								r="4.5"
								fill={floor.active ? "#FBBF24" : "#475569"}
							/>

							{/* Floor Labels */}
							<text
								x="368"
								y={y + 32}
								fill={floor.active ? "#F8FAFC" : "#94A3B8"}
								fontFamily="var(--font-jetbrains-mono), monospace"
								fontSize="11.5"
								fontWeight="700"
								letterSpacing="0.8"
							>
								{floor.name}
							</text>
							<text
								x="368"
								y={y + 49}
								fill={floor.active ? "#FBBF24" : "#64748B"}
								fontFamily="var(--font-jetbrains-mono), monospace"
								fontSize="8.5"
								fontWeight="650"
								letterSpacing="0.5"
							>
								{floor.note}
							</text>
						</g>
					);
				})}

				{/* Main Vertical Riser / Breaker Taps */}
				<path
					d="M106 68h24m-24 80h24m-24 80h24m-24 80h24m-24 80h24"
					stroke="#F59E0B"
					strokeWidth="2"
				/>

				<text
					x="88"
					y="510"
					fill="#64748B"
					fontFamily="var(--font-jetbrains-mono), monospace"
					fontSize="8.5"
					letterSpacing="1"
				>
					ILLUSTRATIVE ZONING · FLOOR NAMES ARE CONFIGURABLE
				</text>
			</svg>
		</div>
	);
}
