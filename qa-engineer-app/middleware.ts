import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

export function middleware(request: NextRequest) {
  const path = request.nextUrl.pathname;

  // Admin logic
  const isAdminPublicPath = path === "/admin/login";
  const adminToken = request.cookies.get("adminToken")?.value;
  if (path.startsWith("/admin") && !isAdminPublicPath) {
    if (!adminToken || adminToken !== "demo-admin-token") {
      const url = new URL("/admin/login", request.url);
      url.searchParams.set("from", path);
      return NextResponse.redirect(url);
    }
  }
  if (isAdminPublicPath && adminToken === "demo-admin-token") {
    return NextResponse.redirect(new URL("/admin", request.url));
  }

  // Client logic
  const isClientPublicPath =
    path === "/client/login" || path === "/client/client-register";
  const clientToken = request.cookies.get("token")?.value;
  if (path.startsWith("/client") && !isClientPublicPath) {
    if (!clientToken) {
      const url = new URL("/client/client-register", request.url);
      return NextResponse.redirect(url);
    }
  }
  if (isClientPublicPath && clientToken) {
    return NextResponse.redirect(new URL("/client/dashboard", request.url));
  }

  return NextResponse.next();
}

// Configure middleware to run on admin routes
export const config = {
  matcher: ["/admin/:path*", "/client/:path*"],
};
