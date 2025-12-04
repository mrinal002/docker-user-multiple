import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { verifyToken } from "./lib/auth";

const publicRoutes = ["/login", "/register", "/forgot-password"];
const authRoutes = ["/login", "/register"];

export async function middleware(request: NextRequest) {
    const { pathname } = request.nextUrl;

    // Allow public routes and static files
    if (pathname.startsWith("/_next") || pathname.startsWith("/api") || pathname === "/") {
        return NextResponse.next();
    }

    // Check if route starts with /reset-password (dynamic route)
    if (pathname.startsWith("/reset-password")) {
        return NextResponse.next();
    }

    // Get session token
    const token = request.cookies.get("session")?.value;
    const user = token ? await verifyToken(token) : null;


    // Redirect authenticated users away from auth pages
    if (user && authRoutes.some(route => pathname.startsWith(route))) {
        const role = user.role;
        const dashboardPath = role === "owner" ? "/dashboard/owner" :
            role === "sub_client" ? "/dashboard/sub-client" :
                "/dashboard/client";
        return NextResponse.redirect(new URL(dashboardPath, request.url));
    }

    // Protect dashboard routes
    if (pathname.startsWith("/dashboard")) {
        if (!user) {
            return NextResponse.redirect(new URL("/login", request.url));
        }

        // Role-based access control
        if (pathname.startsWith("/dashboard/owner") && user.role !== "owner") {
            const dashboardPath = user.role === "sub_client" ? "/dashboard/sub-client" : "/dashboard/client";
            return NextResponse.redirect(new URL(dashboardPath, request.url));
        }

        if (pathname.startsWith("/dashboard/sub-client") && user.role !== "sub_client") {
            const dashboardPath = user.role === "owner" ? "/dashboard/owner" : "/dashboard/client";
            return NextResponse.redirect(new URL(dashboardPath, request.url));
        }

        if (pathname.startsWith("/dashboard/client") && user.role !== "client") {
            const dashboardPath = user.role === "owner" ? "/dashboard/owner" : "/dashboard/sub-client";
            return NextResponse.redirect(new URL(dashboardPath, request.url));
        }
    }

    return NextResponse.next();
}

export const config = {
    matcher: [
        /*
         * Match all request paths except:
         * - _next/static (static files)
         * - _next/image (image optimization files)
         * - favicon.ico (favicon file)
         * - public files (public folder)
         */
        "/((?!_next/static|_next/image|favicon.ico|.*\\..*|api).*)",
    ],
};
