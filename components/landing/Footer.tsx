import Image from "next/image";
import Link from "next/link";

export function Footer() {
	return (
		<footer className="landing-footer" id="faq">
			<div className="landing-container landing-footer-grid">
				<div>
					<Link className="landing-brand" href="/" aria-label="GardaVolt home">
						<Image src="/icon.svg" width={30} height={30} alt="" unoptimized />
						<span>GardaVolt</span>
					</Link>
					<p>IoT building operations for lighting, power, and energy telemetry.</p>
				</div>
				<div>
					<h2>Platform</h2>
					<a href="#capabilities">Capabilities</a>
					<a href="#architecture">Architecture</a>
					<a href="#hardware">Hardware &amp; MQTT</a>
				</div>
				<div>
					<h2>Console</h2>
					<Link href="/login">Sign In</Link>
					<Link href="/login">Open BMS Console</Link>
				</div>
				<div>
					<h2>System status</h2>
					<span className="landing-status">
						<span aria-hidden="true" />
						API integration available
					</span>
					<p>Realtime status depends on backend and broker connectivity.</p>
				</div>
			</div>
			<div className="landing-container landing-footer-bottom">
				<span>© 2026 GardaVolt</span>
				<span>Smart facility operations</span>
			</div>
		</footer>
	);
}
