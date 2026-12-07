import type { Metadata } from "next";
import Link from "next/link";
import { Footer, Navbar } from "@/components/landing";
import { marketingAdvantages } from "@/lib";

export const metadata: Metadata = { title: "Features", description: "Explore GardaVolt web lighting control, device status synchronization, modular architecture, and phased development." };

export default function FeaturesPage() {
	return <><Navbar /><main className="mx-auto min-h-screen w-[min(1000px,calc(100%-32px))] pt-32 pb-20"><p className="font-mono text-xs uppercase tracking-widest text-cyan-400">GardaVolt capabilities</p><h1 className="mt-4 max-w-3xl text-4xl font-semibold text-white md:text-6xl">Features for clearer building operations</h1><p className="mt-6 max-w-2xl text-slate-300">GardaVolt (Garda Volt) brings lighting controls and facility status into a browser dashboard backed by ESP32 hardware nodes.</p><div className="mt-12 grid gap-4 md:grid-cols-2">{marketingAdvantages.map((item) => <article key={item.title} className="rounded-xl border border-white/10 bg-[#0D131D] p-6"><h2 className="text-lg font-semibold text-white">{item.title}</h2><p className="mt-3 text-sm leading-7 text-slate-400">{item.description}</p></article>)}</div><section className="mt-12 rounded-xl border border-cyan-400/20 bg-cyan-400/5 p-7"><h2 className="text-xl font-semibold text-white">Start with lighting, expand in phases</h2><p className="mt-3 text-sm text-slate-300">The initial scope focuses on lighting control and device monitoring. Further modules depend on deployment requirements and integration readiness.</p><Link className="mt-5 inline-flex rounded-full bg-cyan-300 px-5 py-3 text-sm font-semibold text-slate-950 no-underline" href="/architecture">Explore the architecture</Link></section></main><Footer /></>;
}
