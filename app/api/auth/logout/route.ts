import { NextResponse } from "next/server";
import { clearSessionCookie } from "@/lib/auth";

export async function POST() {
    try {
        // Clear session cookie
        await clearSessionCookie();

        return NextResponse.json({
            success: true,
            message: "Logged out successfully",
        });
    } catch (error) {
        console.error("Logout error:", error);
        return NextResponse.json(
            { success: false, error: "An error occurred during logout" },
            { status: 500 }
        );
    }
}
