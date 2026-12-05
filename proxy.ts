import { NextResponse, type NextRequest } from "next/server";

export function proxy(request: NextRequest) {
  if (request.cookies.get("gardavolt_session")?.value) {
    return NextResponse.next();
  }

  return NextResponse.redirect(new URL("/login", request.url));
}

export const config = {
  matcher: [
    "/overview/:path*",
    "/lighting/:path*",
    "/nodes/:path*",
    "/schedules/:path*",
    "/hvac/:path*",
    "/cctv/:path*",
    "/access/:path*",
    "/buildings/:path*",
    "/users/:path*",
  ],
};
