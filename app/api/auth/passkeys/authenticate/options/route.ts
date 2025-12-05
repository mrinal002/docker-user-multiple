import { NextRequest, NextResponse } from "next/server";
import { generateAuthenticationOptions } from "@simplewebauthn/server";
import { connectDB } from "@/lib/db";
import { User } from "@/models/User";
import { cookies } from "next/headers";
import { logError, logInfo, logWarning } from "@/lib/logger";

export async function POST(request: NextRequest) {
    try {
        // We don't require authentication here as this is for login
        // But if email is provided, we can target specific credentials
        const body = await request.json().catch(() => ({}));
        const { email } = body;

        await connectDB();

        let userCredentials: any[] = [];

        // If an email is provided, we can narrow down the allowed credentials for that user,
        // but for a fully passwordless flow this is optional.
        if (email) {
            const user = await User.findOne({ email });
            if (!user) {
                logWarning("passkey-login", "Passkey login options - user not found", { email });
                return NextResponse.json({ error: "User not found" }, { status: 404 });
            }

            userCredentials = (user.webauthn_credentials || []).map((cred: any) => ({
                id: cred.id,
                transports: cred.transports,
            }));
        }

        const rpID = process.env.WEBAUTHN_RP_ID || "localhost";

        const options = await generateAuthenticationOptions({
            rpID,
            allowCredentials: userCredentials.length > 0 ? userCredentials : undefined,
            userVerification: "preferred",
        });

        // Store challenge in a short-lived cookie so we can verify without needing the email.
        const res = NextResponse.json(options);
        res.cookies.set("webauthn_auth_challenge", options.challenge, {
            httpOnly: true,
            sameSite: "lax",
            secure: process.env.NODE_ENV === "production",
            maxAge: 60, // 1 minute
            path: "/",
        });

        return res;
    } catch (error) {
        logError("passkey-auth-options", error, { endpoint: "/api/auth/passkeys/authenticate/options" });
        return NextResponse.json({ error: "Internal server error" }, { status: 500 });
    }
}
