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
	const [activeChannels, setActiveChannels] = useState([
		true,
		true,
		false,
		true,
	]);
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
		setActivity((current) =>
			[
				{
					message: `Channel ${index + 1} toggled in demo`,
					time: stamp,
				},
				...current,
			].slice(0, 3),
		);
	};

	return (
		<div
			className="overflow-hidden rounded-xl border border-white/9 bg-[#0B111B] shadow-[0_26px_70px_rgba(0,0,0,0.35)]"
			aria-label="Interactive controller telemetry demo"
		>
			{/* Top Bar */}
			<div className="flex min-h-13.5 items-center justify-between border-b border-white/8 px-4.5">
				<div className="flex items-center gap-2.5 text-[11px] font-bold text-[#DCE6EF]">
					<span
						className="h-1.75 w-1.75 animate-pulse rounded-full bg-emerald-500 shadow-[0_0_0_4px_rgba(16,185,129,0.12)]"
						aria-hidden="true"
					/>
					Controller preview
					<span className="rounded-full border border-white/10 px-1.5 py-0.5 font-mono text-[8px] text-[#7F91A6]">
						DEMO DATA
					</span>
				</div>
				<span className="font-mono text-[9px] text-emerald-300">
					HEARTBEAT · ONLINE
				</span>
			</div>

			{/* Main Content Grid */}
			<div className="grid grid-cols-1 gap-3 p-3.5 sm:grid-cols-[1.08fr_0.92fr]">
				{/* Controller Node Info */}
				<section
					className="rounded-[7px] border border-white/7 bg-[#101822] p-3 sm:col-span-full"
					aria-label="Controller details"
				>
					<span className="text-[8px] font-bold tracking-widest text-[#7F91A6] uppercase">
						Technician module
					</span>
					<code className="mt-1.5 block font-mono text-[13px] tabular-nums text-[#EDF7F5]">
						GV-ESP32-88B6CF0D5020
					</code>
					<div className="mt-2.5 flex flex-wrap items-center justify-between gap-2 font-mono text-[9px] tabular-nums text-[#91A1B4]">
						<span>192.168.1.42</span>
						<span>RSSI −61 dBm</span>
						<span>{activeCount} / 4 ports active</span>
					</div>
					<div
						className="mt-2.5 flex flex-wrap gap-1.5"
						aria-label="Example building floors"
					>
						{["Floor 1", "Lobby", "Basement"].map((floor) => (
							<span
								className="rounded border border-white/8 px-1.5 py-1 text-[8px] text-[#ABB8C7]"
								key={floor}
							>
								{floor}
							</span>
						))}
					</div>
				</section>

				{/* Sample Load & Relay Controls */}
				<section
					className="rounded-[7px] border border-white/7 bg-[#101822] p-3"
					aria-labelledby="preview-load-heading"
				>
					<div className="flex items-baseline justify-between">
						<span
							className="text-[8px] font-bold tracking-widest text-[#7F91A6] uppercase"
							id="preview-load-heading"
						>
							Sample load
						</span>
						<span className="font-mono text-base tabular-nums text-amber-500">
							{sampleWatts} W
						</span>
					</div>

					<div
						className="mt-3 flex h-19.5 items-end gap-1.5 border-b border-white/8"
						role="img"
						aria-label="Illustrative hourly energy bar chart"
					>
						{baseHourlyWh.map((value, index) => {
							const height = Math.round(value * (activeCount / 3));
							return (
								<span
									className="min-w-1 flex-1 rounded-t-xs bg-linear-to-b from-amber-400 to-amber-600 transition-[height] duration-200"
									key={`${index}-${value}`}
									style={{ height: `${height}%` }}
								/>
							);
						})}
					</div>

					<div className="mt-1.5 flex justify-between font-mono text-[8px] text-[#687990]">
						<span>00:00</span>
						<span>06:00</span>
						<span>12:00</span>
						<span>18:00</span>
					</div>

					<div
						className="mt-2.5 grid gap-1.5"
						aria-label="Interactive demo relay channels"
					>
						{channels.map((channel, index) => (
							<div
								className="flex items-center justify-between text-[9px] text-[#ADB9C7]"
								key={channel}
							>
								<span>
									CH{index + 1} · {channel}
								</span>
								<button
									type="button"
									aria-label={`${channel} demo relay`}
									aria-pressed={activeChannels[index]}
									onClick={() => toggleChannel(index)}
									className={`h-3.75 w-6.75 cursor-pointer rounded-full border p-0.5 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-400 ${
										activeChannels[index]
											? "border-amber-500 bg-amber-600"
											: "border-[#45556A] bg-[#263244]"
									}`}
								>
									<span
										className={`block h-2.25 w-2.25 rounded-full bg-white transition-transform duration-150 ${
											activeChannels[index] ? "translate-x-2.75" : ""
										}`}
									/>
								</button>
							</div>
						))}
					</div>
				</section>

				{/* Recent Activity */}
				<section
					className="rounded-[7px] border border-white/7 bg-[#101822] p-3"
					aria-label="Sample activity"
				>
					<span className="text-[8px] font-bold tracking-widest text-[#7F91A6] uppercase">
						Recent activity
					</span>
					<div className="mt-3 grid gap-2.5" aria-live="polite">
						{activity.map((item, index) => (
							<div
								className="flex items-start gap-2.5 text-[9px] leading-[1.45] text-[#BAC6D3]"
								key={`${item.message}-${item.time}-${index}`}
							>
								<span
									className="mt-1 h-1.5 w-1.5 flex-none rounded-full bg-sky-400"
									aria-hidden="true"
								/>
								<span>
									{item.message}
									<span className="mt-0.5 block font-mono text-[8px] text-[#687990]">
										{item.time}
									</span>
								</span>
							</div>
						))}
					</div>
				</section>
			</div>

			<p className="px-3.5 pb-3.5 text-[8px] text-[#687990]">
				Illustrative values and browser-local switches. Not connected to a live
				building.
			</p>
		</div>
	);
}
