import { NextRequest, NextResponse } from "next/server";

export function middleware(request: NextRequest) {
  const token = request.cookies.get("authToken")?.value;
  const role = request.cookies.get("role")?.value;
  const { pathname } = new URL(request.url);

  // If token exists and trying to access login, redirect to dashboard
  if (token && pathname === "/") {
    const dashboardUrl = new URL(
      role === "SUPER_ADMIN" ? "/admin" : "/interviewer",
      request.url
    );
    return NextResponse.redirect(dashboardUrl);
  }

  // If no token and not on login, redirect to login
  if (!token && pathname !== "/") {
    const loginUrl = new URL("/", request.url);
    return NextResponse.redirect(loginUrl);
  }

  // Restrict INTERVIEWER role to only /interviewer routes
  if (role === "INTERVIEWER" && !pathname.startsWith("/interviewer")) {
    const interviewerUrl = new URL("/interviewer", request.url);
    return NextResponse.redirect(interviewerUrl);
  }

  // Otherwise, continue
  return NextResponse.next();
}

export const config = {
  matcher: ["/((?!login|register|api|_next|favicon.ico|static).*)"],
};
