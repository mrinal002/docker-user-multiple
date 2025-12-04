import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import { User } from "@/models/User";
import { getCurrentUser } from "@/lib/auth";

export async function DELETE(
    request: NextRequest,
    props: { params: Promise<{ id: string }> }
) {
    try {
        const params = await props.params;
        const currentUser = await getCurrentUser();
        if (!currentUser) {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
        }

        const { id } = params;


        await connectDB();
        const user = await User.findById(currentUser.userId);
        if (!user) {
            return NextResponse.json({ error: "User not found" }, { status: 404 });
        }

        // Remove the credential
        user.webauthn_credentials = user.webauthn_credentials.filter(
            (cred: any) => cred.id !== id
        );

        await user.save();

        return NextResponse.json({ success: true });
    } catch (error) {
        console.error("Delete passkey error:", error);
        return NextResponse.json({ error: "Internal server error" }, { status: 500 });
    }
}
