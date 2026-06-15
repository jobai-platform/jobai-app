import { NextResponse, type NextRequest } from "next/server";
import { SESSION_MARKER_COOKIE, SESSION_MARKER_VALUE } from "@/shared/auth/session-marker";
import { normalizeCandidatePath } from "@/shared/safe-next-redirect";

const VERCEL_DEPLOYMENT_COOKIE = "__vdpl";
const PROTECTED_CANDIDATE_PATH = /^\/(overview|profile|search-agent)(?:\/|$)/;

export function middleware(request: NextRequest) {
  const legacyPath = request.nextUrl.pathname.startsWith("/app")
    ? normalizeCandidatePath(`${request.nextUrl.pathname}${request.nextUrl.search}`)
    : null;

  if (legacyPath) {
    return redirectToCandidatePath(request, legacyPath);
  }

  if (PROTECTED_CANDIDATE_PATH.test(request.nextUrl.pathname) && !hasSessionMarker(request)) {
    return redirectToLogin(request, `${request.nextUrl.pathname}${request.nextUrl.search}`);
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

function redirectToCandidatePath(request: NextRequest, nextPath: string) {
  if (!hasSessionMarker(request)) {
    return redirectToLogin(request, nextPath);
  }

  return NextResponse.redirect(new URL(nextPath, request.url));
}

function redirectToLogin(request: NextRequest, nextPath: string) {
  const loginUrl = new URL("/login", request.url);
  loginUrl.searchParams.set("next", nextPath);
  return NextResponse.redirect(loginUrl);
}

function hasSessionMarker(request: NextRequest) {
  return request.cookies.get(SESSION_MARKER_COOKIE)?.value === SESSION_MARKER_VALUE;
}

export const config = {
  matcher: [
    "/overview",
    "/overview/:path*",
    "/profile",
    "/profile/:path*",
    "/search-agent",
    "/search-agent/:path*",
    "/app",
    "/app/:path*",
    "/login",
    "/register",
    "/auth/:path*",
  ],
};
