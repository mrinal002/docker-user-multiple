import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import { User } from "@/models/User";
import { getCurrentUser } from "@/lib/auth";
import { logError, logInfo } from "@/lib/logger";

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

        logInfo("passkey-delete", "Passkey deleted successfully", { email: user.email, userId: user._id, passkeyId: id });

        return NextResponse.json({ success: true });
    } catch (error) {
        logError("passkey-delete", error, { endpoint: "/api/auth/passkeys/[id]" });
        return NextResponse.json({ error: "Internal server error" }, { status: 500 });
    }
}
