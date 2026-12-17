export const DASHBOARD_ROUTES = [
	"/overview",
	"/lighting",
	"/nodes",
	"/schedules",
	"/buildings",
	"/users",
];

export function isDashboardPath(pathname: string | null): boolean {
	if (!pathname) return false;
	return DASHBOARD_ROUTES.some(
		(route) => pathname === route || pathname.startsWith(`${route}/`),
	);
}
