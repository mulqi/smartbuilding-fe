"use client";

import { useState } from "react";

const channels = ["Lobby", "Meeting room", "Corridor", "Exterior"];
const baseHourlyWh = [18, 30, 25, 43, 36, 58, 46, 68, 51, 74, 62, 82];

const initialActivity = [
	{ message: "Heartbeat received", time: "09:42:18" },
	{ message: "Channel 2 state confirmed", time: "09:41:06" },
	{ message: "Hourly energy record updated", time: "09:00:00" },
];

export function HeroTelemetryPreview() {
	const [activeChannels, setActiveChannels] = useState([true, true, false, true]);
	const [activity, setActivity] = useState(initialActivity);
	const activeCount = activeChannels.filter(Boolean).length;
	const sampleWatts = activeCount * 46 + 18;

	const toggleChannel = (index: number) => {
		setActiveChannels((current) =>
			current.map((active, currentIndex) =>
				currentIndex === index ? !active : active,
			),
		);
		const stamp = new Intl.DateTimeFormat("en-GB", {
			hour: "2-digit",
			minute: "2-digit",
			second: "2-digit",
			hour12: false,
		}).format(new Date());
		setActivity((current) => [
			{
				message: `Channel ${index + 1} toggled in demo`,
				time: stamp,
			},
			...current,
		].slice(0, 3));
	};

	return (
		<div className="telemetry-preview" aria-label="Interactive controller telemetry demo">
			<div className="telemetry-topbar">
				<div className="telemetry-brandline">
					<span className="telemetry-heartbeat" aria-hidden="true" />
					Controller preview
					<span className="telemetry-demo-tag">DEMO DATA</span>
				</div>
				<span className="telemetry-state">HEARTBEAT · ONLINE</span>
			</div>
			<div className="telemetry-content">
				<section className="telemetry-node-card" aria-label="Controller details">
					<span className="telemetry-caption">Technician module</span>
					<code className="telemetry-uid">GV-ESP32-88B6CF0D5020</code>
					<div className="telemetry-node-meta">
						<span>192.168.1.42</span>
						<span>RSSI −61 dBm</span>
						<span>{activeCount} / 4 ports active</span>
					</div>
					<div className="telemetry-floor-list" aria-label="Example building floors">
						{["Floor 1", "Lobby", "Basement"].map((floor) => (
							<span className="telemetry-floor-tag" key={floor}>
								{floor}
							</span>
						))}
					</div>
				</section>

				<section className="telemetry-chart-card" aria-labelledby="preview-load-heading">
					<div className="telemetry-card-heading">
						<span className="telemetry-caption" id="preview-load-heading">
							Sample load
						</span>
						<span className="telemetry-wattage">{sampleWatts} W</span>
					</div>
					<div
						className="telemetry-chart"
						role="img"
						aria-label="Illustrative hourly energy bar chart"
					>
						{baseHourlyWh.map((value, index) => {
							const height = Math.round(value * (activeCount / 3));
							return (
								<span
									className="telemetry-bar"
									key={`${index}-${value}`}
									style={{ height: `${height}%` }}
								/>
							);
						})}
					</div>
					<div className="telemetry-chart-labels">
						<span>00:00</span>
						<span>06:00</span>
						<span>12:00</span>
						<span>18:00</span>
					</div>
					<div className="telemetry-channels" aria-label="Interactive demo relay channels">
						{channels.map((channel, index) => (
							<div className="telemetry-channel" key={channel}>
								<span>CH{index + 1} · {channel}</span>
								<button
									type="button"
									aria-label={`${channel} demo relay`}
									aria-pressed={activeChannels[index]}
									onClick={() => toggleChannel(index)}
								>
									<span className="telemetry-channel-thumb" />
								</button>
							</div>
						))}
					</div>
				</section>

				<section className="telemetry-activity-card" aria-label="Sample activity">
					<span className="telemetry-caption">Recent activity</span>
					<div className="telemetry-activity-list" aria-live="polite">
						{activity.map((item, index) => (
							<div className="telemetry-feed-row" key={`${item.message}-${item.time}-${index}`}>
								<span className="telemetry-feed-dot" aria-hidden="true" />
								<span>
									{item.message}
									<span className="telemetry-feed-time">{item.time}</span>
								</span>
							</div>
						))}
					</div>
				</section>
			</div>
			<p className="marketing-demo-note">
				Illustrative values and browser-local switches. Not connected to a live building.
			</p>
		</div>
	);
}
