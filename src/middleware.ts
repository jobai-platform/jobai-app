import { NextResponse, type NextRequest } from "next/server";
import { SESSION_MARKER_COOKIE, SESSION_MARKER_VALUE } from "@/shared/auth/session-marker";

const VERCEL_DEPLOYMENT_COOKIE = "__vdpl";
const PROTECTED_APP_PATH = /^\/app(?:\/|$)/;

export function middleware(request: NextRequest) {
  if (PROTECTED_APP_PATH.test(request.nextUrl.pathname) && !hasSessionMarker(request)) {
    const loginUrl = new URL("/login", request.url);
    loginUrl.searchParams.set(
      "next",
      `${request.nextUrl.pathname}${request.nextUrl.search}`,
    );
    return NextResponse.redirect(loginUrl);
  }

  const response = NextResponse.next();
  const deploymentId = process.env.VERCEL_DEPLOYMENT_ID;

  if (deploymentId && !request.cookies.get(VERCEL_DEPLOYMENT_COOKIE)) {
    response.cookies.set(VERCEL_DEPLOYMENT_COOKIE, deploymentId, {
      httpOnly: true,
      path: "/",
      sameSite: "strict",
      secure: true,
    });
  }

  return response;
}

function hasSessionMarker(request: NextRequest) {
  return request.cookies.get(SESSION_MARKER_COOKIE)?.value === SESSION_MARKER_VALUE;
}

export const config = {
  matcher: ["/app/:path*", "/login", "/register", "/auth/:path*"],
};
