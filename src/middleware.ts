import { NextResponse, type NextRequest } from "next/server";

const VERCEL_DEPLOYMENT_COOKIE = "__vdpl";

export function middleware(request: NextRequest) {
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

export const config = {
  matcher: ["/app/:path*", "/login", "/register", "/auth/:path*"],
};
