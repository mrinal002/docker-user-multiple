import { LucideIcon } from "lucide-react";

interface StatCardProps {
    title: string;
    value: string | number;
    icon: LucideIcon;
    trend?: {
        value: number;
        isPositive: boolean;
    };
    color?: "indigo" | "green" | "orange" | "red" | "blue";
}

const colorClasses = {
    indigo: "bg-indigo-500",
    green: "bg-green-500",
    orange: "bg-orange-500",
    red: "bg-red-500",
    blue: "bg-blue-500",
};

export default function StatCard({ title, value, icon: Icon, trend, color = "indigo" }: StatCardProps) {
    return (
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 hover:shadow-md transition-shadow">
            <div className="flex items-center justify-between mb-4">
                <div className={`w-12 h-12 ${colorClasses[color]} rounded-lg flex items-center justify-center`}>
                    <Icon className="w-6 h-6 text-white" />
                </div>
                {trend && (
                    <span
                        className={`text-sm font-medium ${trend.isPositive ? "text-green-600" : "text-red-600"
                            }`}
                    >
                        {trend.isPositive ? "+" : "-"}
                        {Math.abs(trend.value)}%
                    </span>
                )}
            </div>
            <h3 className="text-gray-600 text-sm font-medium mb-1">{title}</h3>
            <p className="text-3xl font-bold text-gray-900">{value}</p>
        </div>
    );
}
