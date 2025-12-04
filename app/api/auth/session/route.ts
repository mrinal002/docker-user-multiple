import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { connectDB } from "@/lib/db";
import { User } from "@/models/User";

export async function GET() {
    try {
        const currentUser = await getCurrentUser();

        if (!currentUser) {
            return NextResponse.json({ user: null });
        }

        // Connect to database and fetch full user data
        await connectDB();
        const user = await User.findById(currentUser.userId).select("-password_hash");

        if (!user) {
            return NextResponse.json({ user: null });
        }

        return NextResponse.json({
            user: {
                _id: user._id,
                name: user.name,
                email: user.email,
                role: user.role,
                email_verified: user.email_verified,
                last_login: user.last_login,
                createdAt: user.createdAt,
            },
        });
    } catch (error) {
        console.error("Session check error:", error);
        return NextResponse.json({ user: null });
    }
}
