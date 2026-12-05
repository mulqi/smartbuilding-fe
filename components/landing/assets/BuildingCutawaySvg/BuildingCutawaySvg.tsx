const floors = [
	{ name: "ROOFTOP", note: "MECHANICAL / FUTURE", active: false },
	{ name: "FLOOR 2", note: "LIGHTING / RELAY", active: true },
	{ name: "FLOOR 1", note: "LIGHTING / POWER", active: true },
	{ name: "LOBBY", note: "LIGHTING / ZONE", active: true },
	{ name: "BASEMENT", note: "HVAC / SECURITY · PHASE 2", active: false },
];

export function BuildingCutawaySvg() {
	return (
		<div className="building-cutaway">
			<svg
				viewBox="0 0 680 520"
				role="img"
				aria-labelledby="building-svg-title building-svg-description"
			>
				<title id="building-svg-title">Custom floor building elevation</title>
				<desc id="building-svg-description">
					Five configurable building levels with active lighting and power zones,
					and roadmap HVAC and security modules.
				</desc>
				<path d="M48 53h584M48 53l28-28h526l30 28" fill="none" stroke="#cbd5e1" strokeWidth="1.5" />
				<path d="M85 62v420m510-420v420" fill="none" stroke="#94a3b8" strokeWidth="2" />
				<path d="M62 482h556M75 491h530" fill="none" stroke="#94a3b8" strokeWidth="2" />
				<path d="M80 53 340 30l260 23" fill="none" stroke="#cbd5e1" strokeWidth="1" />
				{floors.map((floor, index) => {
					const y = 73 + index * 80;
					return (
						<g className="landing-floor-zone" key={floor.name}>
							<rect
								x="88"
								y={y}
								width="504"
								height="72"
								fill={floor.active ? "#f8fafc" : "#f1f5f9"}
								stroke="#cbd5e1"
							/>
							<path d={`M88 ${y + 61}h504`} stroke="#e2e8f0" />
							<rect
								x="117"
								y={y + 15}
								width="82"
								height="40"
								rx="2"
								fill="#fff"
								stroke="#cbd5e1"
							/>
							<path d={`M128 ${y + 18}v34m26-34v34m26-34v34`} stroke="#e2e8f0" />
							<rect
								x="228"
								y={y + 16}
								width="39"
								height="38"
								fill="#fff"
								stroke="#cbd5e1"
							/>
							<path d={`M247 ${y + 16}v38`} stroke="#e2e8f0" />
							<path
								d={`M268 ${y + 35}h25v-12h18v23h24`}
								fill="none"
								stroke={floor.active ? "#f59e0b" : "#94a3b8"}
								strokeWidth="1.5"
							/>
							<circle
								cx="336"
								cy={y + 46}
								r="4"
								fill={floor.active ? "#fbbf24" : "#94a3b8"}
							/>
							<text
								className="diagram-mono"
								x="372"
								y={y + 31}
								fill="#0b1120"
								fontSize="11"
								fontWeight="700"
								letterSpacing="0.6"
							>
								{floor.name}
							</text>
							<text
								x="372"
								y={y + 48}
								fill={floor.active ? "#92400e" : "#64748b"}
								fontSize="8"
								fontWeight="650"
								letterSpacing="0.4"
							>
								{floor.note}
							</text>
						</g>
					);
				})}
				<path d="M106 68h24m-24 80h24m-24 80h24m-24 80h24m-24 80h24" stroke="#f59e0b" strokeWidth="2" />
				<text x="88" y="510" fill="#64748b" fontSize="8" letterSpacing="1">
					ILLUSTRATIVE ZONING · FLOOR NAMES ARE CONFIGURABLE
				</text>
			</svg>
		</div>
	);
}
