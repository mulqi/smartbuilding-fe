export function ArchitectureDiagram() {
	return (
		<div className="architecture-diagram">
			<svg
				viewBox="0 0 1050 350"
				role="img"
				aria-labelledby="architecture-svg-title architecture-svg-description"
			>
				<title id="architecture-svg-title">GardaVolt application data flow</title>
				<desc id="architecture-svg-description">
					Controller nodes exchange state through backend services. The browser
					console uses REST APIs and Socket.IO events.
				</desc>
				<defs>
					<marker
						id="architecture-arrow"
						markerWidth="8"
						markerHeight="8"
						refX="7"
						refY="4"
						orient="auto"
					>
						<path d="M0 0 8 4 0 8" fill="none" stroke="#38bdf8" strokeWidth="1.5" />
					</marker>
				</defs>
				<path
					d="M324 169H389M660 169H724"
					className="landing-architecture-flow"
					fill="none"
					stroke="#38bdf8"
					strokeDasharray="5 6"
					strokeWidth="1.5"
					markerEnd="url(#architecture-arrow)"
				/>
				<circle r="3" fill="#38bdf8">
					<animateMotion dur="2.4s" repeatCount="indefinite" path="M324 169H389M660 169H724" />
				</circle>
				<path
					d="M389 186H324M724 186H660"
					fill="none"
					stroke="#64748b"
					strokeDasharray="3 6"
					strokeWidth="1"
					markerEnd="url(#architecture-arrow)"
				/>
				<text x="355" y="151" fill="#7dd3fc" fontSize="10" textAnchor="middle">
					DEVICE EVENTS
				</text>
				<text x="692" y="151" fill="#7dd3fc" fontSize="10" textAnchor="middle">
					LIVE UPDATES
				</text>
				<text x="355" y="209" fill="#94a3b8" fontSize="9" textAnchor="middle">
					BACKEND-MEDIATED
				</text>
				<text x="692" y="209" fill="#94a3b8" fontSize="9" textAnchor="middle">
					SOCKET.IO
				</text>

				<g transform="translate(40 73)">
					<rect width="284" height="188" rx="5" fill="#111c2c" stroke="#3b4b60" />
					<text x="20" y="28" fill="#fbbf24" fontSize="10" fontWeight="700" letterSpacing="1.4">
						01 / EDGE HARDWARE
					</text>
					<rect x="20" y="47" width="244" height="74" rx="4" fill="#182538" stroke="#36485e" />
					<rect x="35" y="65" width="39" height="39" rx="3" fill="#0b1120" stroke="#f59e0b" />
					<path d="M45 87h19m-15-9h11m-8 18h5" stroke="#fbbf24" strokeWidth="1.5" />
					<text x="87" y="76" fill="#e2e8f0" fontSize="12" fontWeight="650">
						ESP32 relay node
					</text>
					<text x="87" y="96" fill="#9aabc0" fontSize="10">
						Hardware UID · port capacity
					</text>
					<text className="diagram-mono" x="35" y="141" fill="#fbbf24" fontSize="9">
						HEARTBEAT / IP / Wi-Fi RSSI
					</text>
					<circle cx="248" cy="27" r="4" fill="#10b981" />
					<text x="20" y="168" fill="#aab8ca" fontSize="9">
						Device status and channel records
					</text>
				</g>

				<g transform="translate(389 73)">
					<rect width="271" height="188" rx="5" fill="#111c2c" stroke="#3b4b60" />
					<text x="20" y="28" fill="#38bdf8" fontSize="10" fontWeight="700" letterSpacing="1.4">
						02 / BACKEND SERVICES
					</text>
					<rect x="20" y="47" width="231" height="48" rx="4" fill="#182538" stroke="#36485e" />
					<path d="M36 64h21v14H36zM41 60h21v14" fill="none" stroke="#f59e0b" strokeWidth="1.3" />
					<text x="75" y="66" fill="#e2e8f0" fontSize="11" fontWeight="650">
						REST API
					</text>
					<text x="75" y="82" fill="#9aabc0" fontSize="9">
						Buildings · devices · schedules
					</text>
					<rect x="20" y="105" width="231" height="48" rx="4" fill="#182538" stroke="#36485e" />
					<circle cx="49" cy="129" r="10" fill="none" stroke="#38bdf8" strokeWidth="1.4" />
					<path d="M39 129h20m-10-10v20" stroke="#38bdf8" strokeWidth="1.1" />
					<text x="75" y="125" fill="#e2e8f0" fontSize="11" fontWeight="650">
						Socket.IO events
					</text>
					<text x="75" y="141" fill="#9aabc0" fontSize="9">
						Node · device · telemetry · schedule
					</text>
					<text x="20" y="174" fill="#aab8ca" fontSize="9">
						Firmware transport depends on deployment
					</text>
				</g>

				<g transform="translate(724 73)">
					<rect width="284" height="188" rx="5" fill="#111c2c" stroke="#3b4b60" />
					<text x="20" y="28" fill="#38bdf8" fontSize="10" fontWeight="700" letterSpacing="1.4">
						03 / GARDAVOLT BMS
					</text>
					<rect x="20" y="47" width="244" height="74" rx="4" fill="#182538" stroke="#36485e" />
					<rect x="35" y="62" width="42" height="43" rx="3" fill="#0b1120" stroke="#64748b" />
					<path d="M40 94V81h7v13m4 0V73h7v21m4 0V84h7v10" fill="none" stroke="#38bdf8" strokeWidth="1.5" />
					<text x="88" y="76" fill="#e2e8f0" fontSize="12" fontWeight="650">
						Operator console
					</text>
					<text x="88" y="96" fill="#9aabc0" fontSize="10">
						Live status and control views
					</text>
					<text className="diagram-mono" x="35" y="141" fill="#fbbf24" fontSize="9">
						RBAC / SCHEDULES / ENERGY
					</text>
					<text x="20" y="168" fill="#aab8ca" fontSize="9">
						Multi-building operations
					</text>
				</g>
				<text x="40" y="310" fill="#8091a6" fontSize="9">
					ILLUSTRATIVE APPLICATION FLOW · DEVICE FIRMWARE / BROKER DETAILS ARE NOT IMPLIED
				</text>
			</svg>
		</div>
	);
}
