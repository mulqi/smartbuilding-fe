import type { Metadata } from "next";
import Link from "next/link";
import { Footer, Navbar } from "@/components/landing";

export const metadata: Metadata = { title: "Architecture", description: "How GardaVolt separates its Next.js web dashboard, backend API and device connectivity, and ESP32 relay nodes." };

const layers = [
	{ title: "Web dashboard · Next.js", text: "The smartbuilding-fe application presents the operator interface for lighting controls, building organization, and device status. It is separate from the authenticated operational environment." },
	{ title: "Backend services · API and connectivity", text: "Backend services receive dashboard operations, coordinate device integrations, and provide status updates. API and realtime transport details are deployment-specific; this page does not prescribe a broker topology." },
	{ title: "Edge hardware · ESP32 and relay", text: "ESP32 nodes connect software operations to relay hardware installed in an electrical panel. Relay sizing, wiring, firmware behavior, and local switch integration must be validated for the specific site." },
];

export default function ArchitecturePage() {
	return <><Navbar /><main className="mx-auto min-h-screen w-[min(1000px,calc(100%-32px))] pt-32 pb-20"><p className="font-mono text-xs uppercase tracking-widest text-cyan-400">System architecture</p><h1 className="mt-4 max-w-3xl text-4xl font-semibold text-white md:text-6xl">A clear path from dashboard to building devices</h1><p className="mt-6 max-w-2xl text-slate-300">GardaVolt (Garda Volt) uses a layered IoT Building Management System architecture. Each layer has a defined role, while field behavior depends on the deployed backend and hardware.</p><ol className="mt-12 space-y-4">{layers.map((layer, index) => <li key={layer.title} className="grid gap-5 rounded-xl border border-white/10 bg-[#0D131D] p-6 md:grid-cols-[64px_1fr]"><span className="font-mono text-2xl text-cyan-400">0{index + 1}</span><div><h2 className="text-xl font-semibold text-white">{layer.title}</h2><p className="mt-3 text-sm leading-7 text-slate-400">{layer.text}</p></div></li>)}</ol><section className="mt-10"><h2 className="text-xl font-semibold text-white">Illustrative flow</h2><p className="mt-3 rounded-lg border border-white/10 bg-[#090D13] p-5 font-mono text-sm leading-8 text-cyan-200">Operator → Web dashboard → Backend/API → Device integration → ESP32 node → Relay channel</p><p className="mt-3 text-xs text-slate-500">This diagram describes logical roles only; it does not assert a particular broker or firmware implementation.</p></section><Link className="mt-8 inline-flex rounded-full bg-cyan-300 px-5 py-3 text-sm font-semibold text-slate-950 no-underline" href="/features">View platform features</Link></main><Footer /></>;
}
