"use client";

import { useEffect, useState } from "react";
import { Server, FileText, LifeBuoy, Clock, CheckCircle, AlertCircle } from "lucide-react";
import StatCard from "@/components/dashboard/StatCard";

interface User {
    name: string;
    email: string;
}

export default function ClientDashboard() {
    const [user, setUser] = useState<User | null>(null);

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
            {/* Welcome section */}
            <div className="bg-gradient-to-r from-indigo-600 to-purple-600 rounded-xl p-8 text-white">
                <h1 className="text-3xl font-bold mb-2">
                    Welcome back, {user?.name?.split(" ")[0] || "Client"}! 👋
                </h1>
                <p className="text-indigo-100">
                    Here's an overview of your hosting services and account activity.
                </p>
            </div>

            {/* Stats grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                <StatCard
                    title="Active Services"
                    value={3}
                    icon={Server}
                    color="indigo"
                    trend={{ value: 25, isPositive: true }}
                />
                <StatCard
                    title="Pending Invoices"
                    value={1}
                    icon={FileText}
                    color="orange"
                />
                <StatCard
                    title="Support Tickets"
                    value={2}
                    icon={LifeBuoy}
                    color="blue"
                />
                <StatCard
                    title="Uptime"
                    value="99.9%"
                    icon={CheckCircle}
                    color="green"
                />
            </div>

            {/* Quick actions */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Services overview */}
                <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
                    <h2 className="text-xl font-bold text-gray-900 mb-4">Active Services</h2>
                    <div className="space-y-4">
                        {[
                            { name: "Shared Hosting - Business", status: "Active", color: "green" },
                            { name: "VPS Server - Pro", status: "Active", color: "green" },
                            { name: "Domain - example.com", status: "Expiring Soon", color: "orange" },
                        ].map((service, index) => (
                            <div
                                key={index}
                                className="flex items-center justify-between p-4 bg-gray-50 rounded-lg"
                            >
                                <div className="flex items-center gap-3">
                                    <Server className="w-5 h-5 text-gray-600" />
                                    <div>
                                        <p className="font-medium text-gray-900">{service.name}</p>
                                        <p className="text-sm text-gray-500">Updated 2 days ago</p>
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
                    <button className="mt-4 w-full py-2 text-indigo-600 font-medium hover:bg-indigo-50 rounded-lg transition">
                        View All Services →
                    </button>
                </div>

                {/* Recent activity */}
                <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
                    <h2 className="text-xl font-bold text-gray-900 mb-4">Recent Activity</h2>
                    <div className="space-y-4">
                        {[
                            { action: "Invoice #1234 generated", time: "2 hours ago", icon: FileText },
                            { action: "Support ticket #567 updated", time: "5 hours ago", icon: LifeBuoy },
                            { action: "Service renewed successfully", time: "1 day ago", icon: CheckCircle },
                            { action: "Payment received", time: "3 days ago", icon: FileText },
                        ].map((activity, index) => {
                            const Icon = activity.icon;
                            return (
                                <div key={index} className="flex items-start gap-3">
                                    <div className="w-8 h-8 bg-indigo-100 rounded-lg flex items-center justify-center flex-shrink-0">
                                        <Icon className="w-4 h-4 text-indigo-600" />
                                    </div>
                                    <div className="flex-1">
                                        <p className="text-sm font-medium text-gray-900">{activity.action}</p>
                                        <p className="text-xs text-gray-500 flex items-center gap-1 mt-1">
                                            <Clock className="w-3 h-3" />
                                            {activity.time}
                                        </p>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                </div>
            </div>

            {/* Quick actions buttons */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <button className="p-6 bg-white rounded-xl shadow-sm border border-gray-200 hover:shadow-md transition-shadow text-left group">
                    <LifeBuoy className="w-8 h-8 text-indigo-600 mb-3 group-hover:scale-110 transition-transform" />
                    <h3 className="font-semibold text-gray-900 mb-1">Create Ticket</h3>
                    <p className="text-sm text-gray-500">Get help from our support team</p>
                </button>

                <button className="p-6 bg-white rounded-xl shadow-sm border border-gray-200 hover:shadow-md transition-shadow text-left group">
                    <FileText className="w-8 h-8 text-indigo-600 mb-3 group-hover:scale-110 transition-transform" />
                    <h3 className="font-semibold text-gray-900 mb-1">View Invoices</h3>
                    <p className="text-sm text-gray-500">Check your billing history</p>
                </button>

                <button className="p-6 bg-white rounded-xl shadow-sm border border-gray-200 hover:shadow-md transition-shadow text-left group">
                    <Server className="w-8 h-8 text-indigo-600 mb-3 group-hover:scale-110 transition-transform" />
                    <h3 className="font-semibold text-gray-900 mb-1">Order Service</h3>
                    <p className="text-sm text-gray-500">Browse hosting plans</p>
                </button>
            </div>
        </div>
    );
}
