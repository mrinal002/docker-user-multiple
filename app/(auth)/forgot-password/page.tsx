"use client";

import { useState, FormEvent } from "react";
import Link from "next/link";
import { Mail, Loader2, CheckCircle, UserPlus, ArrowLeft } from "lucide-react";
import { useTheme } from "@/lib/theme";

export default function ForgotPasswordPage() {
    const { theme } = useTheme();
    const isDark = theme === "dark";
    const [email, setEmail] = useState("");
    const [error, setError] = useState("");
    const [success, setSuccess] = useState(false);
    const [notFound, setNotFound] = useState(false);
    const [loading, setLoading] = useState(false);

    const handleSubmit = async (e: FormEvent) => {
        e.preventDefault();
        setError("");
        setSuccess(false);
        setNotFound(false);
        setLoading(true);

        try {
            const response = await fetch("/api/auth/password-reset/request", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ email }),
            });

            const data = await response.json();

            if (data.success) {
                if (data.userExists) {
                    setSuccess(true);
                } else {
                    setNotFound(true);
                }
            } else {
                setError(data.error || "An error occurred");
            }
        } catch (err) {
            setError("An error occurred. Please try again.");
        } finally {
            setLoading(false);
        }
    };

    // Show "Account Not Found" - prompt to register
    if (notFound) {
        return (
            <div className="grid gap-8 lg:grid-cols-[1.1fr_0.9fr] lg:items-center lg:gap-12 pt-24">
                <div className="space-y-8">
                    <div className="space-y-4">
                        <div className={`inline-flex items-center gap-2 rounded-full border px-3 py-1 text-xs font-medium backdrop-blur-sm ${
                            isDark 
                                ? "border-amber-500/20 bg-amber-500/5 text-amber-200"
                                : "border-amber-200/30 bg-amber-50 text-amber-700"
                        }`}>
                            <div className={`h-1.5 w-1.5 rounded-full animate-pulse ${
                                isDark ? "bg-amber-400" : "bg-amber-600"
                            }`}></div>
                            Account Recovery
                        </div>
                        <h1 className={`text-4xl font-bold lg:text-5xl ${
                            isDark ? "text-white" : "text-slate-900"
                        }`}>
                            Account not found
                        </h1>
                        <p className={`text-lg leading-relaxed lg:text-xl ${
                            isDark ? "text-white/70" : "text-slate-600"
                        }`}>
                            No account exists with the email <strong>{email}</strong>. Would you like to create a new account?
                        </p>
                    </div>
                </div>

                <div className="relative">
                    <div className={`absolute -inset-1 bg-gradient-to-r rounded-2xl blur-xl ${
                        isDark 
                            ? "from-amber-500/20 to-orange-500/20"
                            : "from-amber-400/30 to-orange-400/30"
                    }`}></div>
                    <div className={`relative rounded-2xl border backdrop-blur-xl p-8 shadow-2xl ${
                        isDark 
                            ? "border-white/10 bg-slate-900/80"
                            : "border-slate-200 bg-white/90"
                    }`}>
                        <div className="text-center mb-8">
                            <div className={`inline-flex items-center justify-center w-16 h-16 rounded-2xl mb-4 border ${
                                isDark 
                                    ? "bg-gradient-to-br from-amber-500/20 to-orange-500/20 border-amber-500/20"
                                    : "bg-gradient-to-br from-amber-100 to-orange-100 border-amber-200"
                            }`}>
                                <UserPlus className={`w-8 h-8 ${
                                    isDark ? "text-amber-300" : "text-amber-600"
                                }`} />
                            </div>
                            <h2 className={`text-3xl font-bold mb-2 ${
                                isDark ? "text-white" : "text-slate-900"
                            }`}>
                                Account Not Found
                            </h2>
                            <p className={isDark ? "text-white/60" : "text-slate-600"}>
                                No account exists with this email address
                            </p>
                        </div>

                        <div className="space-y-4">
                            <Link
                                href="/register"
                                className={`w-full flex items-center justify-center rounded-xl px-6 py-3.5 text-sm font-semibold transition-all hover:-translate-y-0.5 ${
                                    isDark 
                                        ? "bg-gradient-to-r from-amber-500 to-orange-500 text-white shadow-lg shadow-amber-500/25 hover:shadow-amber-500/40"
                                        : "bg-gradient-to-r from-amber-500 to-orange-500 text-white shadow-lg shadow-amber-400/25 hover:shadow-amber-400/40"
                                }`}
                            >
                                Create New Account
                            </Link>
                            <button
                                onClick={() => setNotFound(false)}
                                className={`w-full flex items-center justify-center rounded-xl px-6 py-3.5 text-sm font-semibold transition-all hover:-translate-y-0.5 ${
                                    isDark 
                                        ? "border border-white/10 bg-white/5 text-white hover:bg-white/10"
                                        : "border border-slate-200 bg-white text-slate-900 hover:bg-slate-50"
                                }`}
                            >
                                Try Different Email
                            </button>
                        </div>

                        <div className="mt-8 text-center text-sm">
                            <Link
                                href="/login"
                                className={`inline-flex items-center gap-2 transition-colors ${
                                    isDark 
                                        ? "text-white/60 hover:text-amber-200"
                                        : "text-slate-600 hover:text-amber-600"
                                }`}
                            >
                                <ArrowLeft className="w-4 h-4" />
                                Back to Login
                            </Link>
                        </div>
                    </div>
                </div>
            </div>
        );
    }

    // Show "Check Your Email" success message
    if (success) {
        return (
            <div className="grid gap-8 lg:grid-cols-[1.1fr_0.9fr] lg:items-center lg:gap-12 pt-24">
                <div className="space-y-8">
                    <div className="space-y-4">
                        <div className={`inline-flex items-center gap-2 rounded-full border px-3 py-1 text-xs font-medium backdrop-blur-sm ${
                            isDark 
                                ? "border-emerald-500/20 bg-emerald-500/5 text-emerald-200"
                                : "border-emerald-200/30 bg-emerald-50 text-emerald-700"
                        }`}>
                            <div className={`h-1.5 w-1.5 rounded-full animate-pulse ${
                                isDark ? "bg-emerald-400" : "bg-emerald-600"
                            }`}></div>
                            Email Sent
                        </div>
                        <h1 className={`text-4xl font-bold lg:text-5xl ${
                            isDark ? "text-white" : "text-slate-900"
                        }`}>
                            Check your email
                        </h1>
                        <p className={`text-lg leading-relaxed lg:text-xl ${
                            isDark ? "text-white/70" : "text-slate-600"
                        }`}>
                            We've sent a password reset link to <strong>{email}</strong>. Check your spam folder if you don't see the email within a few minutes.
                        </p>
                    </div>
                </div>

                <div className="relative">
                    <div className={`absolute -inset-1 bg-gradient-to-r rounded-2xl blur-xl ${
                        isDark 
                            ? "from-emerald-500/20 to-teal-500/20"
                            : "from-emerald-400/30 to-teal-400/30"
                    }`}></div>
                    <div className={`relative rounded-2xl border backdrop-blur-xl p-8 shadow-2xl ${
                        isDark 
                            ? "border-white/10 bg-slate-900/80"
                            : "border-slate-200 bg-white/90"
                    }`}>
                        <div className="text-center mb-8">
                            <div className={`inline-flex items-center justify-center w-16 h-16 rounded-2xl mb-4 border ${
                                isDark 
                                    ? "bg-gradient-to-br from-emerald-500/20 to-teal-500/20 border-emerald-500/20"
                                    : "bg-gradient-to-br from-emerald-100 to-teal-100 border-emerald-200"
                            }`}>
                                <CheckCircle className={`w-8 h-8 ${
                                    isDark ? "text-emerald-300" : "text-emerald-600"
                                }`} />
                            </div>
                            <h2 className={`text-3xl font-bold mb-2 ${
                                isDark ? "text-white" : "text-slate-900"
                            }`}>
                                Check Your Email
                            </h2>
                            <p className={isDark ? "text-white/60" : "text-slate-600"}>
                                Reset link sent successfully
                            </p>
                        </div>

                        <div className="space-y-4">
                            <Link
                                href="/login"
                                className={`w-full flex items-center justify-center rounded-xl px-6 py-3.5 text-sm font-semibold transition-all hover:-translate-y-0.5 ${
                                    isDark 
                                        ? "bg-gradient-to-r from-amber-500 to-orange-500 text-white shadow-lg shadow-amber-500/25 hover:shadow-amber-500/40"
                                        : "bg-gradient-to-r from-amber-500 to-orange-500 text-white shadow-lg shadow-amber-400/25 hover:shadow-amber-400/40"
                                }`}
                            >
                                Back to Login
                            </Link>
                        </div>

                        <div className="mt-8 text-center text-sm">
                            <button
                                onClick={() => setSuccess(false)}
                                className={`inline-flex items-center gap-2 transition-colors ${
                                    isDark 
                                        ? "text-white/60 hover:text-amber-200"
                                        : "text-slate-600 hover:text-amber-600"
                                }`}
                            >
                                <ArrowLeft className="w-4 h-4" />
                                Try Different Email
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="grid gap-8 lg:grid-cols-[1.1fr_0.9fr] lg:items-center lg:gap-12 pt-24">
            <div className="space-y-8">
                <div className="space-y-4">
                    <div className={`inline-flex items-center gap-2 rounded-full border px-3 py-1 text-xs font-medium backdrop-blur-sm ${
                        isDark 
                            ? "border-amber-500/20 bg-amber-500/5 text-amber-200"
                            : "border-amber-200/30 bg-amber-50 text-amber-700"
                    }`}>
                        <div className={`h-1.5 w-1.5 rounded-full animate-pulse ${
                            isDark ? "bg-amber-400" : "bg-amber-600"
                        }`}></div>
                        Password Recovery
                    </div>
                    <h1 className={`text-4xl font-bold lg:text-5xl ${
                        isDark ? "text-white" : "text-slate-900"
                    }`}>
                        Forgot your password?
                    </h1>
                    <p className={`text-lg leading-relaxed lg:text-xl ${
                        isDark ? "text-white/70" : "text-slate-600"
                    }`}>
                        No worries. Enter your email address and we'll send you a link to reset your password.
                    </p>
                </div>

                <div className="space-y-6">
                    <div className="grid gap-4">
                        <div className={`flex items-start gap-4 rounded-xl border p-4 backdrop-blur-sm transition-all hover:border-white/20 hover:bg-white/10 ${
                            isDark 
                                ? "border-white/10 bg-white/5 hover:border-white/20"
                                : "border-slate-200 bg-white/50 hover:border-slate-300 hover:bg-white/70"
                        }`}>
                            <div className={`flex h-10 w-10 items-center justify-center rounded-lg ${
                                isDark ? "bg-amber-500/10" : "bg-amber-100"
                            }`}>
                                <div className={`h-2 w-2 rounded-full ${
                                    isDark ? "bg-amber-400" : "bg-amber-500"
                                }`}></div>
                            </div>
                            <div className="flex-1">
                                <h3 className={`font-semibold mb-1 ${
                                    isDark ? "text-white" : "text-slate-900"
                                }`}>Secure Reset</h3>
                                <p className={`text-sm ${
                                    isDark ? "text-white/60" : "text-slate-600"
                                }`}>Password reset links expire after 1 hour</p>
                            </div>
                        </div>
                        <div className={`flex items-start gap-4 rounded-xl border p-4 backdrop-blur-sm transition-all hover:border-white/20 hover:bg-white/10 ${
                            isDark 
                                ? "border-white/10 bg-white/5 hover:border-white/20"
                                : "border-slate-200 bg-white/50 hover:border-slate-300 hover:bg-white/70"
                        }`}>
                            <div className={`flex h-10 w-10 items-center justify-center rounded-lg ${
                                isDark ? "bg-emerald-500/10" : "bg-emerald-100"
                            }`}>
                                <div className={`h-2 w-2 rounded-full ${
                                    isDark ? "bg-emerald-400" : "bg-emerald-500"
                                }`}></div>
                            </div>
                            <div className="flex-1">
                                <h3 className={`font-semibold mb-1 ${
                                    isDark ? "text-white" : "text-slate-900"
                                }`}>Email Verification</h3>
                                <p className={`text-sm ${
                                    isDark ? "text-white/60" : "text-slate-600"
                                }`}>Secure verification process</p>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            <div className="relative">
                <div className={`absolute -inset-1 bg-gradient-to-r rounded-2xl blur-xl ${
                    isDark 
                        ? "from-amber-500/20 to-orange-500/20"
                        : "from-amber-400/30 to-orange-400/30"
                }`}></div>
                <div className={`relative rounded-2xl border backdrop-blur-xl p-8 shadow-2xl ${
                    isDark 
                        ? "border-white/10 bg-slate-900/80"
                        : "border-slate-200 bg-white/90"
                }`}>
                    <div className="text-center mb-8">
                        <div className={`inline-flex items-center justify-center w-16 h-16 rounded-2xl mb-4 border ${
                            isDark 
                                ? "bg-gradient-to-br from-amber-500/20 to-orange-500/20 border-amber-500/20"
                                : "bg-gradient-to-br from-amber-100 to-orange-100 border-amber-200"
                        }`}>
                            <Mail className={`w-8 h-8 ${
                                isDark ? "text-amber-300" : "text-amber-600"
                            }`} />
                        </div>
                        <h2 className={`text-3xl font-bold mb-2 ${
                            isDark ? "text-white" : "text-slate-900"
                        }`}>
                            Reset Password
                        </h2>
                        <p className={isDark ? "text-white/60" : "text-slate-600"}>
                            Enter your email to receive a reset link
                        </p>
                    </div>

                    {error && (
                        <div className={`mb-6 rounded-xl border px-4 py-3 text-sm backdrop-blur-sm ${
                            isDark 
                                ? "border-red-500/30 bg-red-500/5 text-red-200"
                                : "border-red-200 bg-red-50 text-red-700"
                        }`}>
                            <div className="flex items-center gap-2">
                                <div className={`h-1.5 w-1.5 rounded-full ${
                                    isDark ? "bg-red-400" : "bg-red-500"
                                }`}></div>
                                {error}
                            </div>
                        </div>
                    )}

                    <form onSubmit={handleSubmit} className="space-y-6">
                        <div>
                            <label className={`mb-2 block text-sm font-medium ${
                                isDark ? "text-white/90" : "text-slate-700"
                            }`}>
                                Email Address
                            </label>
                            <div className="relative group">
                                <div className="absolute inset-y-0 left-0 flex items-center pl-4 pointer-events-none">
                                    <Mail className={`h-5 w-5 transition-colors ${
                                        isDark 
                                            ? "text-white/40 group-focus-within:text-amber-400"
                                            : "text-slate-400 group-focus-within:text-amber-600"
                                    }`} />
                                </div>
                                <input
                                    type="email"
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                    className={`w-full rounded-xl border pl-12 pr-4 py-3.5 transition-all focus:outline-none focus:ring-2 hover:border-white/20 ${
                                        isDark 
                                            ? "border-white/10 bg-white/5 text-white placeholder:text-white/40 focus:border-amber-500/30 focus:ring-amber-500/20"
                                            : "border-slate-200 bg-white text-slate-900 placeholder:text-slate-400 focus:border-amber-300 focus:ring-amber-200"
                                    }`}
                                    placeholder="name@company.com"
                                    required
                                />
                            </div>
                        </div>

                        <button
                            type="submit"
                            disabled={loading}
                            className="relative w-full group"
                        >
                            <div className={`absolute inset-0 bg-gradient-to-r rounded-xl blur opacity-0 group-hover:opacity-20 transition-opacity ${
                                isDark 
                                    ? "from-amber-500 to-orange-500"
                                    : "from-amber-400 to-orange-400"
                            }`}></div>
                            <div className={`relative flex w-full items-center justify-center rounded-xl px-6 py-3.5 text-sm font-semibold transition-all hover:-translate-y-0.5 disabled:opacity-60 disabled:translate-y-0 ${
                                isDark 
                                    ? "bg-gradient-to-r from-amber-500 to-orange-500 text-white shadow-lg shadow-amber-500/25 hover:shadow-amber-500/40"
                                    : "bg-gradient-to-r from-amber-500 to-orange-500 text-white shadow-lg shadow-amber-400/25 hover:shadow-amber-400/40"
                            }`}>
                                {loading ? (
                                    <>
                                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                        Sending reset link...
                                    </>
                                ) : (
                                    "Send Reset Link"
                                )}
                            </div>
                        </button>
                    </form>

                    <div className="mt-8 text-center text-sm">
                        <Link
                            href="/login"
                            className={`inline-flex items-center gap-2 transition-colors ${
                                isDark 
                                    ? "text-white/60 hover:text-amber-200"
                                    : "text-slate-600 hover:text-amber-600"
                            }`}
                        >
                            <ArrowLeft className="w-4 h-4" />
                            Back to Login
                        </Link>
                    </div>
                </div>
            </div>
        </div>
    );
}
