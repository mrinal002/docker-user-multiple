"use client";

import { useTheme } from "@/lib/theme";
import AuthHeader from "@/components/auth/AuthHeader";

export default function AuthLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    const { theme } = useTheme();
    const isDark = theme === "dark";

    return (
        <div className={`relative min-h-screen overflow-hidden ${isDark
                ? "bg-slate-950 text-slate-50"
                : "bg-gradient-to-br from-slate-50 to-slate-100 text-slate-900"
            }`}>
            <div className="pointer-events-none absolute inset-0">
                {isDark ? (
                    <>
                        <div className="absolute -left-10 top-10 h-64 w-64 rounded-full bg-amber-500/10 blur-3xl"></div>
                        <div className="absolute bottom-0 right-0 h-80 w-80 rounded-full bg-indigo-500/10 blur-3xl"></div>
                    </>
                ) : (
                    <>
                        <div className="absolute -left-10 top-10 h-64 w-64 rounded-full bg-amber-200/20 blur-3xl"></div>
                        <div className="absolute bottom-0 right-0 h-80 w-80 rounded-full bg-blue-200/20 blur-3xl"></div>
                    </>
                )}
            </div>
            <div className="mx-auto flex max-w-6xl flex-col px-6 pb-24 pt-10 lg:px-8">
                <AuthHeader />
                {children}
            </div>
        </div>
    );
}
