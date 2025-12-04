"use client";

import PasskeyManager from "@/components/dashboard/PasskeyManager";

export default function ClientSettingsPage() {
    return (
        <div className="space-y-6">
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
                <h1 className="text-2xl font-bold text-gray-900 mb-2">Account Settings</h1>
                <p className="text-gray-500">Manage your account security and preferences.</p>
            </div>

            <PasskeyManager />
        </div>
    );
}
