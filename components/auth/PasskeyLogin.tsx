"use client";

import { useState } from "react";
import { startAuthentication } from "@simplewebauthn/browser";
import { Fingerprint } from "lucide-react";
import { useRouter } from "next/navigation";

interface PasskeyLoginProps {
    email?: string;
}

export default function PasskeyLogin({ email }: PasskeyLoginProps) {
    const [loading, setLoading] = useState(false);
    const router = useRouter();

    const handleLogin = async () => {
        setLoading(true);
        try {
            // Get options
            const optionsRes = await fetch("/api/auth/passkeys/authenticate/options", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
            });

            if (!optionsRes.ok) {
                const error = await optionsRes.json();
                throw new Error(error.error || "Failed to get authentication options");
            }

            const options = await optionsRes.json();

            // Start authentication
            const asseResp = await startAuthentication(options);


            // Verify authentication
            const verifyRes = await fetch("/api/auth/passkeys/authenticate/verify", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    response: asseResp,
                }),
            });

            const verification = await verifyRes.json();

            if (verification.verified) {
                // Redirect based on role
                const role = verification.role;
                if (role === "owner") router.push("/dashboard/owner");
                else if (role === "sub_client") router.push("/dashboard/sub-client");
                else router.push("/dashboard/client");
            } else {
                alert("Login failed");
            }
        } catch (error) {
            console.error("Login error", error);
            if (error instanceof Error) {
                alert(error.message || "Failed to authenticate with passkey");
            } else {
                alert("Failed to authenticate with passkey");
            }
        } finally {
            setLoading(false);
        }
    };

    return (
        <button
            type="button"
            onClick={handleLogin}
            disabled={loading}
            className="w-full flex items-center justify-center gap-2 px-4 py-2 bg-white border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-violet-500 transition disabled:opacity-50 disabled:cursor-not-allowed"
        >
            <Fingerprint className="w-5 h-5 text-violet-600" />
            {loading ? "Authenticating..." : "Sign in with Passkey"}
        </button>
    );
}
