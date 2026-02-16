import { NextRequest, NextResponse } from "next/server";
import { extractTokenFromHeader, verifyToken } from "@/lib/auth";

// Define protected routes
const protectedRoutes = [
  "/dashboard",
  "/api/claims",
  "/api/documents",
  "/api/narratives",
  "/api/validation",
  "/api/patients",
];

const publicRoutes = ["/", "/login", "/register", "/api/auth/login", "/api/auth/register"];

export function middleware(request: NextRequest) {
  const pathname = request.nextUrl.pathname;

  // Check if route is protected
  const isProtected = protectedRoutes.some((route) => pathname.startsWith(route));
  const isPublic = publicRoutes.some((route) => pathname.startsWith(route));

  // Allow all public routes
  if (isPublic) {
    return NextResponse.next();
  }

  // For protected routes, check authentication
  if (isProtected) {
    const token = extractTokenFromHeader(request.headers.get("authorization"));

    if (!token) {
      // Redirect to login for page routes, return 401 for API routes
      if (pathname.startsWith("/api")) {
        return NextResponse.json(
          { success: false, error: "Unauthorized" },
          { status: 401 }
        );
      }
      return NextResponse.redirect(new URL("/login", request.url));
    }

    // Verify token
    const decoded = verifyToken(token);

    if (!decoded) {
      // Redirect to login for page routes, return 401 for API routes
      if (pathname.startsWith("/api")) {
        return NextResponse.json(
          { success: false, error: "Unauthorized" },
          { status: 401 }
        );
      }
      return NextResponse.redirect(new URL("/login", request.url));
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/:path*"],
};
