import { NextRequest, NextResponse } from "next/server";
import { verifyAuthenticationResponse } from "@simplewebauthn/server";
import { connectDB } from "@/lib/db";
import { User } from "@/models/User";
import { generateToken } from "@/lib/auth";
import { cookies } from "next/headers";
import { logError, logInfo, logWarning } from "@/lib/logger";

export async function POST(request: NextRequest) {
    try {
        const body = await request.json();
        const { response } = body;

        await connectDB();

        // Retrieve the expected challenge from the cookie that was set during the options step
        const cookieStore = await cookies();
        const challengeCookie = cookieStore.get("webauthn_auth_challenge");
        const expectedChallenge = challengeCookie?.value;

        if (!expectedChallenge) {
            return NextResponse.json({ error: "Authentication challenge not found or expired" }, { status: 400 });
        }

        // Prefer looking up the user via WebAuthn userHandle (which we set to the user's _id at registration time)
        const userHandleB64 = response?.response?.userHandle;
        if (!userHandleB64) {
            return NextResponse.json(
                { error: "userHandle missing from authentication response" },
                { status: 400 },
            );
        }

        const userId = Buffer.from(userHandleB64, "base64url").toString();
        const user = await User.findById(userId);

        if (!user) {
            logWarning("passkey-login", "Passkey login failed - user not found", { userId });
            return NextResponse.json({ error: "User not found" }, { status: 404 });
        }

        // Ensure webauthn_credentials exists and is an array
        if (!user.webauthn_credentials || !Array.isArray(user.webauthn_credentials)) {
            return NextResponse.json({ error: "No passkeys registered for this user" }, { status: 400 });
        }

        // The credential ID from the WebAuthn response is already base64url encoded
        const credentialID = response?.id;

        if (!credentialID) {
            return NextResponse.json({ error: "Credential ID missing from response" }, { status: 400 });
        }

        // Find the credential
        // We try exact match first, then normalized base64url match
        let credential = user.webauthn_credentials.find(
            (cred: any) => cred && cred.id === credentialID,
        );

        if (!credential) {
            // Try normalizing the input ID to ensure it matches stored format (base64url no padding)
            try {
                const normalizedID = Buffer.from(credentialID, "base64url").toString("base64url");
                credential = user.webauthn_credentials.find(
                    (cred: any) => cred && cred.id === normalizedID,
                );
            } catch (e) {
                // Ignore encoding errors
            }
        }

        if (!credential) {
            logWarning("passkey-login", "Passkey login failed - credential not found", { userId: user._id, credentialID });
            return NextResponse.json({ error: "Credential not found" }, { status: 400 });
        }

        // Convert to plain object to ensure all properties are accessible
        const credentialObj = credential.toObject ? credential.toObject() : credential;

        if (!credentialObj.publicKey) {
            return NextResponse.json({ error: "Credential public key is missing in database" }, { status: 500 });
        }

        // Ensure counter exists, default to 0 if missing
        const currentCounter = credentialObj.counter ?? 0;

        // Ensure all required fields are present
        if (!credentialObj.publicKey) {
            return NextResponse.json(
                { error: "Invalid credential data: missing publicKey" },
                { status: 500 }
            );
        }

        // Convert publicKey from base64 string to Uint8Array
        // The library expects publicKey as Uint8Array
        let credentialPublicKey: Uint8Array;
        try {
            const publicKeyBuffer = Buffer.from(credentialObj.publicKey, "base64");
            // Convert Buffer to Uint8Array
            credentialPublicKey = new Uint8Array(publicKeyBuffer);
        } catch (e) {
            logError("passkey-auth-verify", e, { context: "publicKey conversion" });
            return NextResponse.json(
                { error: "Invalid public key format" },
                { status: 500 }
            );
        }

        // The library expects id as a Base64URLString (string), not Buffer
        // Use the credentialID from the response directly (already base64url encoded)
        const expectedOrigin = process.env.WEBAUTHN_ORIGIN || "http://localhost:3000";
        const expectedRPID = process.env.WEBAUTHN_RP_ID || "localhost";

        const verification = await verifyAuthenticationResponse({
            response,
            expectedChallenge,
            expectedOrigin,
            expectedRPID,
            requireUserVerification: false, // Must match userVerification: "preferred" from registration
            credential: {
                id: credentialID, // Base64URLString (string)
                publicKey: credentialPublicKey as any, // Uint8Array - using type assertion to handle Buffer compatibility
                counter: currentCounter,
            },
        });

        if (verification.verified) {
            const { authenticationInfo } = verification;

            // Update counter - find the credential again to update it
            const credentialIndex = user.webauthn_credentials.findIndex(
                (cred: any) => cred && cred.id === credentialObj.id,
            );
            if (credentialIndex !== -1) {
                if (authenticationInfo && authenticationInfo.newCounter !== undefined) {
                    user.webauthn_credentials[credentialIndex].counter = authenticationInfo.newCounter;
                } else {
                    // Fallback: increment counter if newCounter is not provided
                    const current = user.webauthn_credentials[credentialIndex].counter ?? 0;
                    user.webauthn_credentials[credentialIndex].counter = current + 1;
                }
            }
            await user.save();

            // Generate session token
            const token = await generateToken({
                userId: user._id,
                email: user.email,
                role: user.role,
            });

            // Set session cookie on response
            const nextResponse = NextResponse.json({ verified: true, role: user.role });
            nextResponse.cookies.set("session", token, {
                httpOnly: true,
                secure: process.env.NODE_ENV === "production",
                sameSite: "lax",
                maxAge: 60 * 60 * 24 * 7, // 7 days
                path: "/",
            });

            logInfo("passkey-login", "User logged in successfully via passkey", { email: user.email, userId: user._id, role: user.role });

            return nextResponse;
        }

        return NextResponse.json({ error: "Verification failed" }, { status: 400 });
    } catch (error) {
        logError("passkey-auth-verify", error, { endpoint: "/api/auth/passkeys/authenticate/verify" });
        return NextResponse.json(
            { error: "Internal server error: " + (error instanceof Error ? error.message : String(error)) },
            { status: 500 }
        );
    }
}
