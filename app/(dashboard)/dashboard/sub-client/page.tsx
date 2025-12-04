"use client";

import { useEffect, useState } from "react";
import { Server, FileText, AlertCircle, User, CheckCircle, Shield } from "lucide-react";
import StatCard from "@/components/dashboard/StatCard";

interface UserData {
    name: string;
    email: string;
}

export default function SubClientDashboard() {
    const [user, setUser] = useState<UserData | null>(null);

    useEffect(() => {
        fetchUser();
    }, []);

    const fetchUser = async () => {
        const response = await fetch("/api/auth/session");
        const data = await response.json();
        if (data.user) {
            setUser(data.user);
        }
    };

    return (
        <div className="space-y-6">
            {/* Welcome section with sub-account indicator */}
            <div className="bg-gradient-to-r from-blue-600 to-cyan-600 rounded-xl p-8 text-white">
                <div className="flex items-center gap-3 mb-2">
                    <Shield className="w-8 h-8" />
                    <span className="px-3 py-1 bg-white/20 rounded-full text-sm font-medium">
                        Sub-Account
                    </span>
                </div>
                <h1 className="text-3xl font-bold mb-2">
                    Welcome, {user?.name?.split(" ")[0] || "User"}! 👋
                </h1>
                <p className="text-blue-100">
                    You're accessing services delegated by your parent account.
                </p>
            </div>

            {/* Stats grid - Limited compared to main client */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                <StatCard
                    title="Assigned Services"
                    value={2}
                    icon={Server}
                    color="blue"
                />
                <StatCard
                    title="Open Tickets"
                    value={1}
                    icon={FileText}
                    color="orange"
                />
                <StatCard
                    title="Permissions"
                    value="Limited"
                    icon={Shield}
                    color="indigo"
                />
            </div>

            {/* Parent account info */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
                <div className="flex items-center gap-3 mb-4">
                    <User className="w-6 h-6 text-gray-600" />
                    <h2 className="text-xl font-bold text-gray-900">Parent Account Information</h2>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="p-4 bg-gray-50 rounded-lg">
                        <p className="text-sm text-gray-500 mb-1">Account Owner</p>
                        <p className="font-medium text-gray-900">John Doe</p>
                    </div>
                    <div className="p-4 bg-gray-50 rounded-lg">
                        <p className="text-sm text-gray-500 mb-1">Account Type</p>
                        <p className="font-medium text-gray-900">Business Premium</p>
                    </div>
                    <div className="p-4 bg-gray-50 rounded-lg">
                        <p className="text-sm text-gray-500 mb-1">Your Access Level</p>
                        <p className="font-medium text-gray-900">View & Manage Assigned Services</p>
                    </div>
                    <div className="p-4 bg-gray-50 rounded-lg">
                        <p className="text-sm text-gray-500 mb-1">Account Status</p>
                        <div className="flex items-center gap-2">
                            <CheckCircle className="w-4 h-4 text-green-600" />
                            <p className="font-medium text-green-600">Active</p>
                        </div>
                    </div>
                </div>
            </div>

            {/* Assigned services */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
                <h2 className="text-xl font-bold text-gray-900 mb-4">Assigned Services</h2>
                <div className="space-y-4">
                    {[
                        { name: "Shared Hosting - Starter", status: "Active", color: "green" },
                        { name: "Email Hosting", status: "Active", color: "green" },
                    ].map((service, index) => (
                        <div
                            key={index}
                            className="flex items-center justify-between p-4 bg-gray-50 rounded-lg"
                        >
                            <div className="flex items-center gap-3">
                                <Server className="w-5 h-5 text-gray-600" />
                                <div>
                                    <p className="font-medium text-gray-900">{service.name}</p>
                                    <p className="text-sm text-gray-500">Managed by parent account</p>
                                </div>
                            </div>
                            <span
                                className={`px-3 py-1 rounded-full text-xs font-medium ${service.color === "green"
                                        ? "bg-green-100 text-green-700"
                                        : "bg-orange-100 text-orange-700"
                                    }`}
                            >
                                {service.status}
                            </span>
                        </div>
                    ))}
                </div>
            </div>

            {/* Limitations notice */}
            <div className="bg-amber-50 border border-amber-200 rounded-xl p-6">
                <div className="flex items-start gap-3">
                    <AlertCircle className="w-6 h-6 text-amber-600 flex-shrink-0 mt-0.5" />
                    <div>
                        <h3 className="font-semibold text-amber-900 mb-2">Sub-Account Limitations</h3>
                        <ul className="text-sm text-amber-800 space-y-1">
                            <li>• You can only access services assigned to you by the parent account</li>
                            <li>• Billing and payment features are managed by the parent account</li>
                            <li>• Some administrative features may be restricted</li>
                            <li>• Contact the parent account owner for additional access</li>
                        </ul>
                    </div>
                </div>
            </div>

            {/* Quick actions */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <button className="p-6 bg-white rounded-xl shadow-sm border border-gray-200 hover:shadow-md transition-shadow text-left group">
                    <Server className="w-8 h-8 text-blue-600 mb-3 group-hover:scale-110 transition-transform" />
                    <h3 className="font-semibold text-gray-900 mb-1">Manage Services</h3>
                    <p className="text-sm text-gray-500">View and manage assigned services</p>
                </button>

                <button className="p-6 bg-white rounded-xl shadow-sm border border-gray-200 hover:shadow-md transition-shadow text-left group">
                    <FileText className="w-8 h-8 text-blue-600 mb-3 group-hover:scale-110 transition-transform" />
                    <h3 className="font-semibold text-gray-900 mb-1">Support Tickets</h3>
                    <p className="text-sm text-gray-500">Create and view your tickets</p>
                </button>
            </div>
        </div>
    );
}
