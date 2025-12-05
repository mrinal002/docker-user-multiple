import { NextRequest, NextResponse } from "next/server";
import { generateRegistrationOptions } from "@simplewebauthn/server";
import { connectDB } from "@/lib/db";
import { User } from "@/models/User";
import { getCurrentUser } from "@/lib/auth";
import { logError, logInfo } from "@/lib/logger";

export async function POST(request: NextRequest) {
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

        // Generate registration options
        // Note: simplewebauthn v13+ requires userID to be a byte array (BufferSource),
        // not a string. We encode the Mongo ObjectId string into a Buffer.
        const rpID = process.env.WEBAUTHN_RP_ID || "localhost";
        const rpName = process.env.WEBAUTHN_RP_NAME || "Hosting WHMCS";

        const options = await generateRegistrationOptions({
            rpName,
            rpID,
            userID: Buffer.from(String(user._id)),
            userName: user.email,
            userDisplayName: user.name,
            attestationType: "none",
            authenticatorSelection: {
                residentKey: "preferred",
                userVerification: "preferred",
                authenticatorAttachment: "platform",
            },
        });

        // Save challenge to user
        user.current_challenge = options.challenge;
        await user.save();

        logInfo("passkey-register", "Passkey registration options generated", { email: user.email, userId: user._id });

        return NextResponse.json(options);
    } catch (error) {
        logError("passkey-register-options", error, { endpoint: "/api/auth/passkeys/register/options" });
        return NextResponse.json({ error: "Internal server error: " + (error as Error).message }, { status: 500 });
    }

}
