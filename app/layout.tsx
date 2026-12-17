import { publicPages, siteUrl } from "@/lib/seo";
import type { Metadata, Viewport } from "next";
import { Plus_Jakarta_Sans, JetBrains_Mono } from "next/font/google";
import { Toaster } from "sonner";
import { LocalePreferenceSync, PwaRegistrar } from "@/components/pwa";
import "./globals.css";

const plusJakarta = Plus_Jakarta_Sans({
	variable: "--font-plus-jakarta",
	subsets: ["latin"],
});

const jetBrainsMono = JetBrains_Mono({
	variable: "--font-jetbrains-mono",
	subsets: ["latin"],
});

export const metadata: Metadata = {
	title: "GardaVolt BMS",
	metadataBase: new URL(siteUrl),
	description: publicPages["/"].description,
	appleWebApp: {
		capable: true,
		title: "GardaVolt",
		statusBarStyle: "black-translucent",
	},
	icons: {
		icon: [
			{ url: "/icon.svg", type: "image/svg+xml" },
			{ url: "/icon-192.png", sizes: "192x192", type: "image/png" },
			{ url: "/icon-512.png", sizes: "512x512", type: "image/png" },
		],
		apple: "/icon-192.png",
	},
};

export const viewport: Viewport = {
	themeColor: "#f8fafc",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
	return (
		<html
			lang="id"
			data-theme="light"
			className={`${plusJakarta.variable} ${jetBrainsMono.variable} h-full antialiased`}
		>
			<body className="min-h-full flex flex-col">
				<PwaRegistrar />
				<LocalePreferenceSync />
				{children}
				<Toaster
					position="bottom-right"
					toastOptions={{
						style: {
							background: "var(--bg-surface)",
							border: "1px solid var(--border-subtle)",
							color: "var(--text-primary)",
						},
					}}
				/>
			</body>
		</html>
	);
}
