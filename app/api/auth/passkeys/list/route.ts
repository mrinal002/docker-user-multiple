import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import { User } from "@/models/User";
import { getCurrentUser } from "@/lib/auth";

export async function GET(request: NextRequest) {
    try {
        const currentUser = await getCurrentUser();
        if (!currentUser) {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
        }

        await connectDB();
        const user = await User.findById(currentUser.userId);
        if (!user) {
            return NextResponse.json({ error: "User not found" }, { status: 404 });
        }

        const credentials = (user.webauthn_credentials || []).map((cred: any) => {
            const createdAt =
                cred.createdAt instanceof Date
                    ? cred.createdAt
                    : user.createdAt instanceof Date
                        ? user.createdAt
                        : new Date();

            return {
                id: cred.id,
                deviceName: cred.deviceName || "Unknown Device",
                createdAt,
            };
        });

        return NextResponse.json({ credentials });
    } catch (error) {
        console.error("List passkeys error:", error);
        if (error instanceof Error) {
            console.error("Error message:", error.message);
            console.error("Error stack:", error.stack);
        }
        return NextResponse.json(
            { error: "Internal server error: " + (error as Error).message },
            { status: 500 },
        );
    }
}
