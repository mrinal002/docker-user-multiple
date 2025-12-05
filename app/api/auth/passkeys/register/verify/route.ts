import { NextRequest, NextResponse } from "next/server";
import { verifyRegistrationResponse } from "@simplewebauthn/server";
import { connectDB } from "@/lib/db";
import { User } from "@/models/User";
import { getCurrentUser } from "@/lib/auth";
import { logError, logInfo, logWarning } from "@/lib/logger";

export async function POST(request: NextRequest) {
    try {
        const currentUser = await getCurrentUser();
        if (!currentUser) {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
        }

        const body = await request.json();
        const { response, deviceName } = body;

        await connectDB();
        const user = await User.findById(currentUser.userId).select("+current_challenge");
        if (!user) {
            return NextResponse.json({ error: "User not found" }, { status: 404 });
        }

        const expectedOrigin = process.env.WEBAUTHN_ORIGIN || "http://localhost:3000";
        const expectedRPID = process.env.WEBAUTHN_RP_ID || "localhost";

        const verification = await verifyRegistrationResponse({
            response,
            expectedChallenge: user.current_challenge,
            expectedOrigin,
            expectedRPID,
            // We generated options with userVerification: "preferred",
            // so don't *require* UV here. If you want to force biometrics/PIN,
            // change this to true and set userVerification: "required".
            requireUserVerification: false,
        });

        if (verification.verified && verification.registrationInfo) {
            const registrationInfo = verification.registrationInfo as any;

            logInfo("passkey-register", "Passkey registration info received", { registrationInfo });

            if (!registrationInfo.credential) {
                throw new Error("registrationInfo.credential is missing");
            }

            const {
                credential: { id: credentialID, publicKey: credentialPublicKey, counter },
                credentialDeviceType,
                credentialBackedUp,
            } = registrationInfo;

            if (!credentialID) {
                throw new Error("credentialID is missing from registrationInfo.credential");
            }
            if (!credentialPublicKey) {
                throw new Error("credentialPublicKey is missing from registrationInfo.credential");
            }

            // Normalize credential ID and public key to base64/base64url strings for storage
            const idBase64Url =
                credentialID instanceof ArrayBuffer || ArrayBuffer.isView(credentialID)
                    ? Buffer.from(credentialID as ArrayBuffer).toString("base64url")
                    : String(credentialID); // It's already base64url encoded if it's a string

            const publicKeyBase64 =
                credentialPublicKey instanceof ArrayBuffer || ArrayBuffer.isView(credentialPublicKey)
                    ? Buffer.from(credentialPublicKey as ArrayBuffer).toString("base64")
                    : Buffer.from(String(credentialPublicKey)).toString("base64");

            // Add new credential
            user.webauthn_credentials.push({
                id: idBase64Url,
                publicKey: publicKeyBase64,
                counter,
                transports: response.response.transports,
                deviceName: deviceName || "Unknown Device",
            });

            // Clear challenge
            user.current_challenge = undefined;
            await user.save();

            logInfo("passkey-register", "Passkey registered successfully", { email: user.email, userId: user._id, deviceName: deviceName || "Unknown Device" });

            return NextResponse.json({ verified: true });
        }

        logWarning("passkey-register", "Passkey registration verification failed", { userId: currentUser.userId });
        return NextResponse.json({ error: "Verification failed" }, { status: 400 });
    } catch (error) {
        logError("passkey-register-verify", error, { endpoint: "/api/auth/passkeys/register/verify" });
        return NextResponse.json(
            { error: "Internal server error: " + (error as Error).message },
            { status: 500 },
        );
    }
}
