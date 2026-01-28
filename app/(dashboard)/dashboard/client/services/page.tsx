"use client";

import Link from "next/link";
import { Database, Zap, Globe, Shield } from "lucide-react";

export default function ServicesPage() {
    const services = [
        {
            id: "mongodb",
            name: "MongoDB Database",
            description: "Self-managed MongoDB instances with full database access.",
            icon: Database,
            href: "/dashboard/client/services/mongodb",
            color: "green",
            status: "Available"
        },
        {
            id: "nodejs",
            name: "Node.js Hosting",
            description: "Deploy and manage your Node.js projects with ease.",
            icon: Zap,
            href: "/dashboard/client/services/nodejs",
            color: "indigo",
            status: "Coming Soon"
        }
    ];

    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-2xl font-bold text-gray-900">Available Services</h1>
                    <p className="text-gray-500">Choose a service to manage or deploy a new instance.</p>
                </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {services.map((service) => {
                    const Icon = service.icon;
                    return (
                        <Link
                            key={service.id}
                            href={service.href}
                            className="bg-white p-6 rounded-xl shadow-sm border border-gray-200 hover:shadow-md transition-shadow group"
                        >
                            <div className="flex items-start justify-between mb-4">
                                <div className={`p-3 rounded-lg bg-${service.color}-50 text-${service.color}-600 group-hover:scale-110 transition-transform`}>
                                    <Icon className="w-6 h-6" />
                                </div>
                                <span className={`px-2 py-1 rounded text-xs font-medium ${service.status === 'Available' ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-700'
                                    }`}>
                                    {service.status}
                                </span>
                            </div>
                            <h3 className="text-lg font-bold text-gray-900 mb-2">{service.name}</h3>
                            <p className="text-gray-600 text-sm mb-4">{service.description}</p>
                            <div className="flex items-center text-indigo-600 font-medium text-sm">
                                Manage Service →
                            </div>
                        </Link>
                    )
                })}
            </div>
        </div>
    );
}
