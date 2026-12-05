export function ArchitectureDiagram() {
	return (
		<div className="w-full overflow-x-auto">
			<svg
				className="h-auto w-full min-w-[680px] select-none"
				viewBox="0 0 1160 330"
				role="img"
				aria-labelledby="architecture-svg-title architecture-svg-description"
			>
				<title id="architecture-svg-title">
					GardaVolt application data flow
				</title>
				<desc id="architecture-svg-description">
					Controller nodes exchange state through backend services. The browser
					console uses REST APIs and Socket.IO events.
				</desc>
				<defs>
					<marker
						id="architecture-arrow-blue"
						markerWidth="8"
						markerHeight="8"
						refX="7"
						refY="4"
						orient="auto"
					>
						<path
							d="M0 0 8 4 0 8"
							fill="none"
							stroke="#38bdf8"
							strokeWidth="1.5"
						/>
					</marker>
					<marker
						id="architecture-arrow-slate"
						markerWidth="8"
						markerHeight="8"
						refX="7"
						refY="4"
						orient="auto"
					>
						<path
							d="M0 0 8 4 0 8"
							fill="none"
							stroke="#64748b"
							strokeWidth="1.5"
						/>
					</marker>
				</defs>

				{/* Forward Telemetry & Live Update Paths (Wide 118px gap) */}
				<path
					d="M320 156H432M724 156H836"
					fill="none"
					stroke="#38bdf8"
					strokeDasharray="5 5"
					strokeWidth="1.5"
					markerEnd="url(#architecture-arrow-blue)"
				/>
				<circle r="3" fill="#38bdf8">
					<animateMotion
						dur="2.2s"
						repeatCount="indefinite"
						path="M320 156H432"
					/>
				</circle>
				<circle r="3" fill="#38bdf8">
					<animateMotion
						dur="2.2s"
						begin="0.6s"
						repeatCount="indefinite"
						path="M724 156H836"
					/>
				</circle>

				{/* Return Command / Acknowledgement Paths */}
				<path
					d="M436 178H324M840 178H728"
					fill="none"
					stroke="#64748b"
					strokeDasharray="3 5"
					strokeWidth="1.2"
					markerEnd="url(#architecture-arrow-slate)"
				/>

				{/* Connector Labels (Centered cleanly in 118px gaps) */}
				<text
					x="378"
					y="138"
					fill="#7dd3fc"
					fontFamily="var(--font-jetbrains-mono), monospace"
					fontSize="9"
					fontWeight="700"
					letterSpacing="0.8"
					textAnchor="middle"
				>
					DEVICE EVENTS
				</text>
				<text
					x="378"
					y="202"
					fill="#94a3b8"
					fontFamily="var(--font-jetbrains-mono), monospace"
					fontSize="8.5"
					letterSpacing="0.6"
					textAnchor="middle"
				>
					BACKEND-MEDIATED
				</text>

				<text
					x="782"
					y="138"
					fill="#7dd3fc"
					fontFamily="var(--font-jetbrains-mono), monospace"
					fontSize="9"
					fontWeight="700"
					letterSpacing="0.8"
					textAnchor="middle"
				>
					LIVE UPDATES
				</text>
				<text
					x="782"
					y="202"
					fill="#94a3b8"
					fontFamily="var(--font-jetbrains-mono), monospace"
					fontSize="8.5"
					letterSpacing="0.6"
					textAnchor="middle"
				>
					SOCKET.IO
				</text>

				{/* 01 / EDGE HARDWARE */}
				<g transform="translate(32 68)">
					<rect
						width="288"
						height="196"
						rx="6"
						fill="#111c2c"
						stroke="#3b4b60"
						strokeWidth="1.1"
					/>
					<text
						x="20"
						y="28"
						fill="#fbbf24"
						fontFamily="var(--font-jetbrains-mono), monospace"
						fontSize="10"
						fontWeight="700"
						letterSpacing="1.4"
					>
						01 / EDGE HARDWARE
					</text>
					<circle cx="264" cy="24" r="4" fill="#10b981" />

					<rect
						x="20"
						y="46"
						width="248"
						height="76"
						rx="4"
						fill="#182538"
						stroke="#36485e"
					/>
					<rect
						x="34"
						y="64"
						width="40"
						height="40"
						rx="3"
						fill="#0b1120"
						stroke="#f59e0b"
					/>
					<path
						d="M44 87h20m-16-9h12m-9 18h6"
						stroke="#fbbf24"
						strokeWidth="1.5"
					/>
					<text x="86" y="79" fill="#e2e8f0" fontSize="12.5" fontWeight="650">
						ESP32 relay node
					</text>
					<text x="86" y="98" fill="#9aabc0" fontSize="10.5">
						Hardware UID · port capacity
					</text>

					<text
						x="20"
						y="148"
						fill="#fbbf24"
						fontFamily="var(--font-jetbrains-mono), monospace"
						fontSize="9.5"
						letterSpacing="0.5"
					>
						HEARTBEAT / IP / Wi-Fi RSSI
					</text>
					<text x="20" y="174" fill="#aab8ca" fontSize="10">
						Device status and channel records
					</text>
				</g>

				{/* 02 / BACKEND SERVICES */}
				<g transform="translate(436 68)">
					<rect
						width="288"
						height="196"
						rx="6"
						fill="#111c2c"
						stroke="#3b4b60"
						strokeWidth="1.1"
					/>
					<text
						x="20"
						y="28"
						fill="#38bdf8"
						fontFamily="var(--font-jetbrains-mono), monospace"
						fontSize="10"
						fontWeight="700"
						letterSpacing="1.4"
					>
						02 / BACKEND SERVICES
					</text>

					<rect
						x="20"
						y="46"
						width="248"
						height="50"
						rx="4"
						fill="#182538"
						stroke="#36485e"
					/>
					<path
						d="M36 64h21v14H36zM41 60h21v14"
						fill="none"
						stroke="#f59e0b"
						strokeWidth="1.3"
					/>
					<text x="76" y="67" fill="#e2e8f0" fontSize="11.5" fontWeight="650">
						REST API
					</text>
					<text x="76" y="84" fill="#9aabc0" fontSize="9.5">
						Buildings · devices · schedules
					</text>

					<rect
						x="20"
						y="106"
						width="248"
						height="50"
						rx="4"
						fill="#182538"
						stroke="#36485e"
					/>
					<circle
						cx="49"
						cy="131"
						r="10"
						fill="none"
						stroke="#38bdf8"
						strokeWidth="1.4"
					/>
					<path d="M39 131h20m-10-10v20" stroke="#38bdf8" strokeWidth="1.1" />
					<text x="76" y="127" fill="#e2e8f0" fontSize="11.5" fontWeight="650">
						Socket.IO events
					</text>
					<text x="76" y="144" fill="#9aabc0" fontSize="9.5">
						Node · device · telemetry · schedule
					</text>

					<text x="20" y="178" fill="#aab8ca" fontSize="9.5">
						Firmware transport depends on deployment
					</text>
				</g>

				{/* 03 / GARDAVOLT BMS */}
				<g transform="translate(840 68)">
					<rect
						width="288"
						height="196"
						rx="6"
						fill="#111c2c"
						stroke="#3b4b60"
						strokeWidth="1.1"
					/>
					<text
						x="20"
						y="28"
						fill="#38bdf8"
						fontFamily="var(--font-jetbrains-mono), monospace"
						fontSize="10"
						fontWeight="700"
						letterSpacing="1.4"
					>
						03 / GARDAVOLT BMS
					</text>

					<rect
						x="20"
						y="46"
						width="248"
						height="76"
						rx="4"
						fill="#182538"
						stroke="#36485e"
					/>
					<rect
						x="34"
						y="62"
						width="42"
						height="44"
						rx="3"
						fill="#0b1120"
						stroke="#64748b"
					/>
					<path
						d="M39 95V82h7v13m4 0V74h7v21m4 0V85h7v10"
						fill="none"
						stroke="#38bdf8"
						strokeWidth="1.5"
					/>
					<text x="88" y="79" fill="#e2e8f0" fontSize="12.5" fontWeight="650">
						Operator console
					</text>
					<text x="88" y="98" fill="#9aabc0" fontSize="10.5">
						Live status and control views
					</text>

					<text
						x="20"
						y="148"
						fill="#fbbf24"
						fontFamily="var(--font-jetbrains-mono), monospace"
						fontSize="9.5"
						letterSpacing="0.5"
					>
						RBAC / SCHEDULES / ENERGY
					</text>
					<text x="20" y="174" fill="#aab8ca" fontSize="10">
						Multi-building operations
					</text>
				</g>

				{/* Bottom Disclaimer */}
				<text
					x="32"
					y="302"
					fill="#64748b"
					fontFamily="var(--font-jetbrains-mono), monospace"
					fontSize="9"
					letterSpacing="0.6"
				>
					ILLUSTRATIVE APPLICATION FLOW · DEVICE FIRMWARE / BROKER DETAILS ARE
					NOT IMPLIED
				</text>
			</svg>
		</div>
	);
}
