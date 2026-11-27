import type { Metadata } from "next";
import { JetBrains_Mono, Plus_Jakarta_Sans } from "next/font/google";
import { Toaster } from "sonner";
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
	title: "GardaVolt",
	description: "Smart building operations console",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
	return (
		<html
			lang="en"
			data-theme="dark"
			className={`${plusJakarta.variable} ${jetBrainsMono.variable} h-full antialiased`}
		>
			<body className="min-h-full flex flex-col">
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
