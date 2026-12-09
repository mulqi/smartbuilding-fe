"use client";

import { useEffect } from "react";
import { useUiStore } from "@/store";

export function LocalePreferenceSync() {
	const setLocale = useUiStore((state) => state.setLocale);

	useEffect(() => {
		const storedLocale = window.localStorage.getItem("smartbuilding-locale");
		const cookieLocale = document.cookie
			.split("; ")
			.find((cookie) => cookie.startsWith("smartbuilding-locale="))
			?.split("=")[1];
		const preferredLocale = storedLocale ?? cookieLocale;

		if (preferredLocale === "en" || preferredLocale === "id") {
			setLocale(preferredLocale);
		} else {
			setLocale("id");
		}
	}, [setLocale]);

	return null;
}
