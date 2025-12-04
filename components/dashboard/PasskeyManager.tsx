"use client";

import { useState, useEffect } from "react";
import { startRegistration } from "@simplewebauthn/browser";
import { Fingerprint, Trash2, Plus, Laptop, Smartphone } from "lucide-react";

interface Passkey {
    id: string;
    deviceName: string;
    createdAt: string;
}

export default function PasskeyManager() {
    const [passkeys, setPasskeys] = useState<Passkey[]>([]);
    const [loading, setLoading] = useState(true);
    const [registering, setRegistering] = useState(false);
    const [deviceName, setDeviceName] = useState("");
    const [showNameInput, setShowNameInput] = useState(false);

    useEffect(() => {
        fetchPasskeys();
    }, []);

    const fetchPasskeys = async () => {
        try {
            const res = await fetch("/api/auth/passkeys/list");
            const data = await res.json();
            if (data.credentials) {
                setPasskeys(data.credentials);
            }
        } catch (error) {
            console.error("Failed to fetch passkeys", error);
        } finally {
            setLoading(false);
        }
    };

    const handleRegister = async () => {
        if (!deviceName) return;
        setRegistering(true);

        try {
            // Get options
            const optionsRes = await fetch("/api/auth/passkeys/register/options", {
                method: "POST",
            });

            if (!optionsRes.ok) {
                const error = await optionsRes.json();
                throw new Error(error.error || "Failed to get registration options");
            }

            const options = await optionsRes.json();

            // Start registration
            const attResp = await startRegistration(options);


            // Verify registration
            const verifyRes = await fetch("/api/auth/passkeys/register/verify", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    response: attResp,
                    deviceName,
                }),
            });

            if (!verifyRes.ok) {
                const error = await verifyRes.json();
                throw new Error(error.error || "Verification failed");
            }

            const verification = await verifyRes.json();

            if (verification.verified) {

                setShowNameInput(false);
                setDeviceName("");
                fetchPasskeys();
            } else {
                alert("Registration failed");
            }
        } catch (error) {
            console.error("Registration error", error);
            alert("Failed to register passkey");
        } finally {
            setRegistering(false);
        }
    };

    const handleDelete = async (id: string) => {
        if (!confirm("Are you sure you want to remove this passkey?")) return;

        try {
            const res = await fetch(`/api/auth/passkeys/${id}`, {
                method: "DELETE",
            });
            if (res.ok) {
                fetchPasskeys();
            }
        } catch (error) {
            console.error("Failed to delete passkey", error);
        }
    };

    return (
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
            <div className="flex items-center justify-between mb-6">
                <div>
                    <h2 className="text-xl font-bold text-gray-900 flex items-center gap-2">
                        <Fingerprint className="w-6 h-6 text-violet-600" />
                        Passkeys
                    </h2>
                    <p className="text-sm text-gray-500 mt-1">
                        Log in securely with Touch ID, Face ID, or Windows Hello.
                    </p>
                </div>
                {!showNameInput && (
                    <button
                        onClick={() => setShowNameInput(true)}
                        className="flex items-center gap-2 px-4 py-2 bg-violet-600 text-white rounded-lg hover:bg-violet-700 transition"
                    >
                        <Plus className="w-4 h-4" />
                        Add Passkey
                    </button>
                )}
            </div>

            {showNameInput && (
                <div className="mb-6 p-4 bg-gray-50 rounded-lg border border-gray-200">
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                        Device Name
                    </label>
                    <div className="flex gap-3">
                        <input
                            type="text"
                            value={deviceName}
                            onChange={(e) => setDeviceName(e.target.value)}
                            placeholder="e.g. MacBook Pro, iPhone 15"
                            className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-violet-500 focus:border-transparent"
                            autoFocus
                        />
                        <button
                            onClick={handleRegister}
                            disabled={!deviceName || registering}
                            className="px-4 py-2 bg-violet-600 text-white rounded-lg hover:bg-violet-700 transition disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                            {registering ? "Registering..." : "Continue"}
                        </button>
                        <button
                            onClick={() => {
                                setShowNameInput(false);
                                setDeviceName("");
                            }}
                            className="px-4 py-2 text-gray-600 hover:bg-gray-200 rounded-lg transition"
                        >
                            Cancel
                        </button>
                    </div>
                </div>
            )}

            {loading ? (
                <div className="text-center py-8 text-gray-500">Loading passkeys...</div>
            ) : passkeys.length === 0 ? (
                <div className="text-center py-8 bg-gray-50 rounded-lg border border-dashed border-gray-300">
                    <Fingerprint className="w-12 h-12 text-gray-300 mx-auto mb-3" />
                    <p className="text-gray-500">No passkeys registered yet.</p>
                </div>
            ) : (
                <div className="space-y-3">
                    {passkeys.map((passkey) => (
                        <div
                            key={passkey.id}
                            className="flex items-center justify-between p-4 bg-white border border-gray-200 rounded-lg hover:border-violet-200 transition"
                        >
                            <div className="flex items-center gap-4">
                                <div className="w-10 h-10 bg-violet-50 rounded-full flex items-center justify-center">
                                    {passkey.deviceName.toLowerCase().includes("phone") ||
                                        passkey.deviceName.toLowerCase().includes("mobile") ? (
                                        <Smartphone className="w-5 h-5 text-violet-600" />
                                    ) : (
                                        <Laptop className="w-5 h-5 text-violet-600" />
                                    )}
                                </div>
                                <div>
                                    <h3 className="font-medium text-gray-900">{passkey.deviceName}</h3>
                                    <p className="text-xs text-gray-500">
                                        Added on {new Date(passkey.createdAt).toLocaleDateString()}
                                    </p>
                                </div>
                            </div>
                            <button
                                onClick={() => handleDelete(passkey.id)}
                                className="p-2 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition"
                                title="Remove passkey"
                            >
                                <Trash2 className="w-5 h-5" />
                            </button>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}
