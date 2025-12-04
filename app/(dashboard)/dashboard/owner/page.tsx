"use client";

import { useEffect, useState } from "react";
import {
    Users,
    DollarSign,
    Server,
    TrendingUp,
    UserPlus,
    AlertCircle,
    CheckCircle,
    Clock,
    Activity,
} from "lucide-react";
import StatCard from "@/components/dashboard/StatCard";

interface UserData {
    name: string;
    email: string;
}

export default function OwnerDashboard() {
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
            {/* Welcome section */}
            <div className="bg-gradient-to-r from-violet-600 to-purple-600 rounded-xl p-8 text-white">
                <h1 className="text-3xl font-bold mb-2">
                    Admin Dashboard - Welcome, {user?.name?.split(" ")[0] || "Admin"}! 👋
                </h1>
                <p className="text-violet-100">
                    Complete overview of your platform's performance and user activity.
                </p>
            </div>

            {/* Stats grid - Comprehensive for owner */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                <StatCard
                    title="Total Users"
                    value={247}
                    icon={Users}
                    color="indigo"
                    trend={{ value: 12, isPositive: true }}
                />
                <StatCard
                    title="Monthly Revenue"
                    value="$12,450"
                    icon={DollarSign}
                    color="green"
                    trend={{ value: 8, isPositive: true }}
                />
                <StatCard
                    title="Active Services"
                    value={542}
                    icon={Server}
                    color="blue"
                    trend={{ value: 15, isPositive: true }}
                />
                <StatCard
                    title="System Health"
                    value="99.8%"
                    icon={Activity}
                    color="green"
                />
            </div>

            {/* Additional admin stats */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <StatCard
                    title="New Signups (30d)"
                    value={34}
                    icon={UserPlus}
                    color="indigo"
                    trend={{ value: 22, isPositive: true }}
                />
                <StatCard
                    title="Open Tickets"
                    value={18}
                    icon={AlertCircle}
                    color="orange"
                />
                <StatCard
                    title="Resolved Today"
                    value={12}
                    icon={CheckCircle}
                    color="green"
                />
            </div>

            {/* Charts and analytics section */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Revenue overview */}
                <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
                    <div className="flex items-center justify-between mb-6">
                        <h2 className="text-xl font-bold text-gray-900">Revenue Overview</h2>
                        <select className="px-3 py-1 border border-gray-300 rounded-lg text-sm">
                            <option>Last 7 days</option>
                            <option>Last 30 days</option>
                            <option>Last 90 days</option>
                        </select>
                    </div>

                    {/* Simple bar chart visualization */}
                    <div className="space-y-4">
                        {[
                            { day: "Mon", amount: 1200, percentage: 60 },
                            { day: "Tue", amount: 1800, percentage: 90 },
                            { day: "Wed", amount: 1500, percentage: 75 },
                            { day: "Thu", amount: 2100, percentage: 100 },
                            { day: "Fri", amount: 1700, percentage: 85 },
                            { day: "Sat", amount: 900, percentage: 45 },
                            { day: "Sun", amount: 800, percentage: 40 },
                        ].map((data) => (
                            <div key={data.day} className="flex items-center gap-4">
                                <span className="text-sm font-medium text-gray-600 w-12">
                                    {data.day}
                                </span>
                                <div className="flex-1 bg-gray-100 rounded-full h-8 relative overflow-hidden">
                                    <div
                                        className="bg-gradient-to-r from-green-500 to-emerald-500 h-full rounded-full flex items-center justify-end pr-3 transition-all duration-500"
                                        style={{ width: `${data.percentage}%` }}
                                    >
                                        <span className="text-xs font-medium text-white">
                                            ${data.amount}
                                        </span>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>

                    <div className="mt-6 pt-6 border-t border-gray-200">
                        <div className="flex items-center justify-between text-sm">
                            <span className="text-gray-600">Total Revenue</span>
                            <span className="text-2xl font-bold text-gray-900">$9,900</span>
                        </div>
                    </div>
                </div>

                {/* Recent users */}
                <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
                    <h2 className="text-xl font-bold text-gray-900 mb-6">Recent Registrations</h2>
                    <div className="space-y-4">
                        {[
                            { name: "Alice Johnson", email: "alice@example.com", date: "2 hours ago", plan: "Business" },
                            { name: "Bob Smith", email: "bob@example.com", date: "5 hours ago", plan: "Professional" },
                            { name: "Carol White", email: "carol@example.com", date: "1 day ago", plan: "Starter" },
                            { name: "David Brown", email: "david@example.com", date: "1 day ago", plan: "Business" },
                            { name: "Eve Davis", email: "eve@example.com", date: "2 days ago", plan: "Enterprise" },
                        ].map((user, index) => (
                            <div
                                key={index}
                                className="flex items-center justify-between p-4 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors"
                            >
                                <div className="flex items-center gap-3">
                                    <div className="w-10 h-10 bg-indigo-100 rounded-full flex items-center justify-center">
                                        <span className="text-sm font-semibold text-indigo-600">
                                            {user.name.charAt(0)}
                                        </span>
                                    </div>
                                    <div>
                                        <p className="font-medium text-gray-900">{user.name}</p>
                                        <p className="text-xs text-gray-500">{user.email}</p>
                                    </div>
                                </div>
                                <div className="text-right">
                                    <p className="text-xs font-medium text-gray-900">{user.plan}</p>
                                    <p className="text-xs text-gray-500 flex items-center gap-1">
                                        <Clock className="w-3 h-3" />
                                        {user.date}
                                    </p>
                                </div>
                            </div>
                        ))}
                    </div>
                    <button className="mt-4 w-full py-2 text-indigo-600 font-medium hover:bg-indigo-50 rounded-lg transition">
                        View All Users →
                    </button>
                </div>
            </div>

            {/* System status */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
                <h2 className="text-xl font-bold text-gray-900 mb-6">System Status</h2>
                <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                    {[
                        { label: "API Server", status: "Operational", color: "green" },
                        { label: "Database", status: "Operational", color: "green" },
                        { label: "Email Service", status: "Operational", color: "green" },
                        { label: "Storage", status: "85% Used", color: "orange" },
                    ].map((item, index) => (
                        <div key={index} className="text-center">
                            <div
                                className={`w-12 h-12 mx-auto mb-3 rounded-full flex items-center justify-center ${item.color === "green" ? "bg-green-100" : "bg-orange-100"
                                    }`}
                            >
                                <CheckCircle
                                    className={`w-6 h-6 ${item.color === "green" ? "text-green-600" : "text-orange-600"
                                        }`}
                                />
                            </div>
                            <p className="font-medium text-gray-900">{item.label}</p>
                            <p
                                className={`text-sm ${item.color === "green" ? "text-green-600" : "text-orange-600"
                                    }`}
                            >
                                {item.status}
                            </p>
                        </div>
                    ))}
                </div>
            </div>

            {/* Quick actions */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <button className="p-6 bg-white rounded-xl shadow-sm border border-gray-200 hover:shadow-md transition-shadow text-left group">
                    <Users className="w-8 h-8 text-violet-600 mb-3 group-hover:scale-110 transition-transform" />
                    <h3 className="font-semibold text-gray-900 mb-1">Manage Users</h3>
                    <p className="text-sm text-gray-500">View and manage all users</p>
                </button>

                <button className="p-6 bg-white rounded-xl shadow-sm border border-gray-200 hover:shadow-md transition-shadow text-left group">
                    <DollarSign className="w-8 h-8 text-violet-600 mb-3 group-hover:scale-110 transition-transform" />
                    <h3 className="font-semibold text-gray-900 mb-1">Revenue Reports</h3>
                    <p className="text-sm text-gray-500">View detailed analytics</p>
                </button>

                <button className="p-6 bg-white rounded-xl shadow-sm border border-gray-200 hover:shadow-md transition-shadow text-left group">
                    <Server className="w-8 h-8 text-violet-600 mb-3 group-hover:scale-110 transition-transform" />
                    <h3 className="font-semibold text-gray-900 mb-1">Services</h3>
                    <p className="text-sm text-gray-500">Manage all services</p>
                </button>

                <button className="p-6 bg-white rounded-xl shadow-sm border border-gray-200 hover:shadow-md transition-shadow text-left group">
                    <TrendingUp className="w-8 h-8 text-violet-600 mb-3 group-hover:scale-110 transition-transform" />
                    <h3 className="font-semibold text-gray-900 mb-1">Analytics</h3>
                    <p className="text-sm text-gray-500">View platform insights</p>
                </button>
            </div>
        </div>
    );
}
