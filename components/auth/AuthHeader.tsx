"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import {
    ArrowRight,
    MoonStar,
    Sparkles,
    Sun,
    UserRound,
} from "lucide-react";
import { useTheme } from "@/lib/theme";

type SessionUser = {
    _id: string;
    name: string;
    email: string;
    role: "client" | "sub_client" | "owner";
};

export default function AuthHeader() {
    const [user, setUser] = useState<SessionUser | null>(null);
    const { theme, toggleTheme } = useTheme();

    useEffect(() => {
        const fetchUser = async () => {
            try {
                const response = await fetch("/api/auth/session");
                const data = await response.json();
                if (data.user) setUser(data.user);
            } catch (error) {
                console.error("Failed to load session", error);
            }
        };
        fetchUser();
    }, []);

    const isDark = theme === "dark";
    const firstName = user?.name?.split(" ")[0];

    return (
        <header
            className={`flex items-center justify-between gap-4 rounded-full border px-4 py-3 backdrop-blur shadow-lg ${
                isDark 
                    ? "border-white/10 bg-slate-900/60 shadow-amber-500/10"
                    : "border-slate-200 bg-white/80 shadow-slate-200"
            }`}
        >
            <Link href="/" className="flex items-center gap-3">
                <span
                    className={`flex h-11 w-11 items-center justify-center rounded-2xl ring-1 ${
                        isDark
                            ? "bg-slate-900/80 ring-white/10"
                            : "bg-slate-100 ring-slate-200"
                    }`}
                >
                    <Sparkles className={`h-5 w-5 ${isDark ? "text-amber-300" : "text-amber-500"}`} />
                </span>
                <div>
                    <p className={`text-sm font-semibold ${isDark ? "text-white" : "text-slate-900"}`}>
                        ApexHost
                    </p>
                    <p className={`text-xs ${isDark ? "text-slate-400" : "text-slate-500"}`}>
                        WHMCS-inspired control, simplified
                    </p>
                </div>
            </Link>

            <div className="flex items-center gap-2 text-sm">


                {user ? (
                    <>
                        <div
                            className={`hidden items-center gap-2 rounded-full px-3 py-1 text-xs sm:flex ${
                                isDark ? "bg-slate-800/70 text-slate-200" : "bg-slate-100 text-slate-700"
                            }`}
                        >
                            <UserRound className="h-4 w-4" />
                            <span>Hi, {firstName}</span>
                        </div>
                        <Link
                            href={`/dashboard/${user.role}`}
                            className={`inline-flex items-center gap-2 rounded-full px-4 py-2 font-semibold transition shadow-lg hover:-translate-y-0.5 hover:shadow-xl ${
                                isDark
                                    ? "bg-white text-slate-950 shadow-amber-500/20 hover:shadow-amber-500/30"
                                    : "bg-slate-900 text-white shadow-slate-200 hover:shadow-slate-300"
                            }`}
                        >
                            Dashboard
                            <ArrowRight className="h-4 w-4" />
                        </Link>
                    </>
                ) : (
                    <>
                        <Link
                            href="/login"
                            className={`hidden rounded-full px-4 py-2 transition md:block ${
                                isDark
                                    ? "text-slate-200 hover:text-white"
                                    : "text-slate-700 hover:text-slate-900"
                            }`}
                        >
                            Sign in
                        </Link>
                                                <Link
                            href="/register"
                            className={`hidden rounded-full px-4 py-2 transition md:block shadow-lg hover:-translate-y-0.5 hover:shadow-xl ${
                                isDark
                                    ? "bg-white text-slate-950 shadow-amber-500/20 hover:shadow-amber-500/30"
                                    : "bg-slate-900 text-white shadow-slate-200 hover:shadow-slate-300"
                            }`}
                        >
                           Sign up 
                        </Link>
                    </>
                )}

                <button
                    onClick={toggleTheme}
                    className={`flex h-10 w-10 items-center justify-center rounded-full border transition hover:-translate-y-0.5 ${
                        isDark
                            ? "border-white/10 bg-slate-800/70 text-slate-100 hover:bg-slate-700/80"
                            : "border-slate-200 bg-white text-slate-700 hover:bg-slate-100"
                    }`}
                    aria-label="Toggle theme"
                >
                    {isDark ? <Sun className="h-5 w-5" /> : <MoonStar className="h-5 w-5" />}
                </button>
            </div>
        </header>
    );
}
