"use client";

import { useState, useEffect, FormEvent } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { Lock, Loader2, CheckCircle, AlertCircle, Check, X, ArrowLeft, Shield, Key, Eye, EyeOff } from "lucide-react";
import { useTheme } from "@/lib/theme";

export default function ResetPasswordPage() {
    const params = useParams();
    const router = useRouter();
    const token = params.token as string;
    const { theme } = useTheme();
    const isDark = theme === "dark";

    const [newPassword, setNewPassword] = useState("");
    const [confirmPassword, setConfirmPassword] = useState("");
    const [error, setError] = useState("");
    const [success, setSuccess] = useState(false);
    const [loading, setLoading] = useState(false);
    const [validatingToken, setValidatingToken] = useState(true);
    const [tokenValid, setTokenValid] = useState(false);
    const [showNewPassword, setShowNewPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);

    // Password strength indicator and validation
    const getPasswordStrength = (pwd: string) => {
        let strength = 0;
        if (pwd.length >= 8) strength++;
        if (/[a-z]/.test(pwd)) strength++;
        if (/[A-Z]/.test(pwd)) strength++;
        if (/[0-9]/.test(pwd)) strength++;
        if (/[^a-zA-Z0-9]/.test(pwd)) strength++;
        return strength;
    };

    const passwordStrength = getPasswordStrength(newPassword);
    const strengthColors = isDark 
        ? ["bg-slate-600", "bg-red-400", "bg-orange-400", "bg-yellow-400", "bg-emerald-400"]
        : ["bg-gray-300", "bg-red-500", "bg-orange-500", "bg-yellow-500", "bg-green-500"];
    const strengthLabels = ["", "Weak", "Fair", "Good", "Strong"];

    // Password validation requirements
    const validationRules = [
        { test: (pwd: string) => pwd.length >= 8, label: "At least 8 characters", met: newPassword.length >= 8 },
        { test: (pwd: string) => /[a-z]/.test(pwd), label: "One lowercase letter", met: /[a-z]/.test(newPassword) },
        { test: (pwd: string) => /[A-Z]/.test(pwd), label: "One uppercase letter", met: /[A-Z]/.test(newPassword) },
        { test: (pwd: string) => /[0-9]/.test(pwd), label: "One number", met: /[0-9]/.test(newPassword) },
        { test: (pwd: string) => /[^a-zA-Z0-9]/.test(pwd), label: "One special character", met: /[^a-zA-Z0-9]/.test(newPassword) },
    ];

    useEffect(() => {
        // In a real app, you might validate the token here
        // For now, we'll assume it's valid and let the backend handle validation
        setValidatingToken(false);
        setTokenValid(true);
    }, [token]);

    const handleSubmit = async (e: FormEvent) => {
        e.preventDefault();
        setError("");

        if (newPassword !== confirmPassword) {
            setError("Passwords do not match");
            return;
        }

        setLoading(true);

        try {
            const response = await fetch("/api/auth/password-reset/confirm", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ token, newPassword }),
            });

            const data = await response.json();

            if (data.success) {
                setSuccess(true);
                setTimeout(() => {
                    router.push("/login");
                }, 3000);
            } else {
                setError(data.error || "Failed to reset password");
            }
        } catch (err) {
            setError("An error occurred. Please try again.");
        } finally {
            setLoading(false);
        }
    };

    if (validatingToken) {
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
                            Validating Token
                        </div>
                        <h1 className={`text-4xl font-bold lg:text-5xl ${
                            isDark ? "text-white" : "text-slate-900"
                        }`}>
                            Verifying reset link
                        </h1>
                        <p className={`text-lg leading-relaxed lg:text-xl ${
                            isDark ? "text-white/70" : "text-slate-600"
                        }`}>
                            Please wait while we validate your password reset link...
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
                        <div className="text-center">
                            <div className={`inline-flex items-center justify-center w-16 h-16 rounded-2xl mb-4 border ${
                                isDark 
                                    ? "bg-gradient-to-br from-amber-500/20 to-orange-500/20 border-amber-500/20"
                                    : "bg-gradient-to-br from-amber-100 to-orange-100 border-amber-200"
                            }`}>
                                <Loader2 className={`w-8 h-8 animate-spin ${
                                    isDark ? "text-amber-300" : "text-amber-600"
                                }`} />
                            </div>
                            <h2 className={`text-3xl font-bold mb-2 ${
                                isDark ? "text-white" : "text-slate-900"
                            }`}>
                                Validating Reset Link
                            </h2>
                            <p className={isDark ? "text-white/60" : "text-slate-600"}>
                                Please wait a moment...
                            </p>
                        </div>
                    </div>
                </div>
            </div>
        );
    }

    if (!tokenValid) {
        return (
            <div className="grid gap-8 lg:grid-cols-[1.1fr_0.9fr] lg:items-center lg:gap-12 pt-24">
                <div className="space-y-8">
                    <div className="space-y-4">
                        <div className={`inline-flex items-center gap-2 rounded-full border px-3 py-1 text-xs font-medium backdrop-blur-sm ${
                            isDark 
                                ? "border-red-500/20 bg-red-500/5 text-red-200"
                                : "border-red-200/30 bg-red-50 text-red-700"
                        }`}>
                            <div className={`h-1.5 w-1.5 rounded-full animate-pulse ${
                                isDark ? "bg-red-400" : "bg-red-600"
                            }`}></div>
                            Link Expired
                        </div>
                        <h1 className={`text-4xl font-bold lg:text-5xl ${
                            isDark ? "text-white" : "text-slate-900"
                        }`}>
                            Invalid or expired link
                        </h1>
                        <p className={`text-lg leading-relaxed lg:text-xl ${
                            isDark ? "text-white/70" : "text-slate-600"
                        }`}>
                            This password reset link is invalid or has expired. Please request a new one to continue.
                        </p>
                    </div>
                </div>

                <div className="relative">
                    <div className={`absolute -inset-1 bg-gradient-to-r rounded-2xl blur-xl ${
                        isDark 
                            ? "from-red-500/20 to-orange-500/20"
                            : "from-red-400/30 to-orange-400/30"
                    }`}></div>
                    <div className={`relative rounded-2xl border backdrop-blur-xl p-8 shadow-2xl ${
                        isDark 
                            ? "border-white/10 bg-slate-900/80"
                            : "border-slate-200 bg-white/90"
                    }`}>
                        <div className="text-center mb-8">
                            <div className={`inline-flex items-center justify-center w-16 h-16 rounded-2xl mb-4 border ${
                                isDark 
                                    ? "bg-gradient-to-br from-red-500/20 to-orange-500/20 border-red-500/20"
                                    : "bg-gradient-to-br from-red-100 to-orange-100 border-red-200"
                            }`}>
                                <AlertCircle className={`w-8 h-8 ${
                                    isDark ? "text-red-300" : "text-red-600"
                                }`} />
                            </div>
                            <h2 className={`text-3xl font-bold mb-2 ${
                                isDark ? "text-white" : "text-slate-900"
                            }`}>
                                Link Invalid
                            </h2>
                            <p className={isDark ? "text-white/60" : "text-slate-600"}>
                                This reset link has expired or is invalid
                            </p>
                        </div>

                        <div className="space-y-4">
                            <Link
                                href="/forgot-password"
                                className={`w-full flex items-center justify-center rounded-xl px-6 py-3.5 text-sm font-semibold transition-all hover:-translate-y-0.5 ${
                                    isDark 
                                        ? "bg-gradient-to-r from-amber-500 to-orange-500 text-white shadow-lg shadow-amber-500/25 hover:shadow-amber-500/40"
                                        : "bg-gradient-to-r from-amber-500 to-orange-500 text-white shadow-lg shadow-amber-400/25 hover:shadow-amber-400/40"
                                }`}
                            >
                                Request New Link
                            </Link>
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
                            Password Updated
                        </div>
                        <h1 className={`text-4xl font-bold lg:text-5xl ${
                            isDark ? "text-white" : "text-slate-900"
                        }`}>
                            Password reset successful!
                        </h1>
                        <p className={`text-lg leading-relaxed lg:text-xl ${
                            isDark ? "text-white/70" : "text-slate-600"
                        }`}>
                            Your password has been reset successfully. You can now login with your new password.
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
                                Success!
                            </h2>
                            <p className={isDark ? "text-white/60" : "text-slate-600"}>
                                Your password has been updated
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
                                Continue to Login
                            </Link>
                        </div>

                        <div className="mt-8 text-center text-sm">
                            <p className={isDark ? "text-white/60" : "text-slate-600"}>
                                Redirecting to login page...
                            </p>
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
                        Create New Password
                    </div>
                    <h1 className={`text-4xl font-bold lg:text-5xl ${
                        isDark ? "text-white" : "text-slate-900"
                    }`}>
                        Set your new password
                    </h1>
                    <p className={`text-lg leading-relaxed lg:text-xl ${
                        isDark ? "text-white/70" : "text-slate-600"
                    }`}>
                        Choose a strong password to secure your account. Make sure it's unique and hard to guess.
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
                                <Shield className={`w-5 h-5 ${
                                    isDark ? "text-amber-400" : "text-amber-600"
                                }`} />
                            </div>
                            <div className="flex-1">
                                <h3 className={`font-semibold mb-1 ${
                                    isDark ? "text-white" : "text-slate-900"
                                }`}>Strong Security</h3>
                                <p className={`text-sm ${
                                    isDark ? "text-white/60" : "text-slate-600"
                                }`}>Use a mix of letters, numbers, and symbols</p>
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
                                <Key className={`w-5 h-5 ${
                                    isDark ? "text-emerald-400" : "text-emerald-600"
                                }`} />
                            </div>
                            <div className="flex-1">
                                <h3 className={`font-semibold mb-1 ${
                                    isDark ? "text-white" : "text-slate-900"
                                }`}>Password Strength</h3>
                                <p className={`text-sm ${
                                    isDark ? "text-white/60" : "text-slate-600"
                                }`}>Real-time strength indicator</p>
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
                            <Lock className={`w-8 h-8 ${
                                isDark ? "text-amber-300" : "text-amber-600"
                            }`} />
                        </div>
                        <h2 className={`text-3xl font-bold mb-2 ${
                            isDark ? "text-white" : "text-slate-900"
                        }`}>
                            Reset Password
                        </h2>
                        <p className={isDark ? "text-white/60" : "text-slate-600"}>
                            Enter your new password below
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
                                New Password
                            </label>
                            <div className="relative group">
                                <div className="absolute inset-y-0 left-0 flex items-center pl-4 pointer-events-none">
                                    <Lock className={`h-5 w-5 transition-colors ${
                                        isDark 
                                            ? "text-white/40 group-focus-within:text-amber-400"
                                            : "text-slate-400 group-focus-within:text-amber-600"
                                    }`} />
                                </div>
                                <input
                                    type={showNewPassword ? "text" : "password"}
                                    value={newPassword}
                                    onChange={(e) => setNewPassword(e.target.value)}
                                    className={`w-full rounded-xl border pl-12 pr-12 py-3.5 transition-all focus:outline-none focus:ring-2 hover:border-white/20 ${
                                        isDark 
                                            ? "border-white/10 bg-white/5 text-white placeholder:text-white/40 focus:border-amber-500/30 focus:ring-amber-500/20"
                                            : "border-slate-200 bg-white text-slate-900 placeholder:text-slate-400 focus:border-amber-300 focus:ring-amber-200"
                                    }`}
                                    placeholder="••••••••"
                                    required
                                />
                                <button
                                    type="button"
                                    onClick={() => setShowNewPassword(!showNewPassword)}
                                    className={`absolute right-4 top-1/2 transform -translate-y-1/2 transition-colors ${
                                        isDark 
                                            ? "text-white/40 hover:text-white/60"
                                            : "text-slate-400 hover:text-slate-600"
                                    }`}
                                >
                                    {showNewPassword ? (
                                        <EyeOff className="w-5 h-5" />
                                    ) : (
                                        <Eye className="w-5 h-5" />
                                    )}
                                </button>
                            </div>
                            {newPassword && (
                                <div className="mt-3 space-y-3">
                                    <div className="flex gap-1 mb-2">
                                        {[1, 2, 3, 4].map((level) => (
                                            <div
                                                key={level}
                                                className={`h-1.5 flex-1 rounded-full transition-colors ${
                                                    level <= passwordStrength ? strengthColors[passwordStrength] : isDark ? "bg-white/10" : "bg-slate-200"
                                                }`}
                                            />
                                        ))}
                                    </div>
                                    <p className={`text-xs ${
                                        isDark ? "text-white/60" : "text-slate-600"
                                    }`}>
                                        Strength: <span className={`font-medium ${
                                            passwordStrength === 4 ? "text-emerald-500" : 
                                            passwordStrength === 3 ? "text-yellow-500" : 
                                            passwordStrength === 2 ? "text-orange-500" : "text-red-500"
                                        }`}>{strengthLabels[passwordStrength]}</span>
                                    </p>
                                    
                                    <div className="space-y-2">
                                        <p className={`text-xs font-medium ${
                                            isDark ? "text-white/80" : "text-slate-700"
                                        }`}>Password must contain:</p>
                                        <div className="space-y-1">
                                            {validationRules.map((rule, index) => (
                                                <div key={index} className="flex items-center gap-2 text-xs">
                                                    <div className={`w-3 h-3 rounded-full flex items-center justify-center ${
                                                        rule.met 
                                                            ? isDark ? "bg-emerald-500/20" : "bg-emerald-100"
                                                            : isDark ? "bg-white/10" : "bg-slate-100"
                                                    }`}>
                                                        {rule.met && (
                                                            <div className={`w-1.5 h-1.5 rounded-full ${
                                                                isDark ? "bg-emerald-400" : "bg-emerald-600"
                                                            }`}></div>
                                                        )}
                                                    </div>
                                                    <span className={
                                                        rule.met 
                                                            ? isDark ? "text-emerald-400" : "text-emerald-600"
                                                            : isDark ? "text-white/50" : "text-slate-500"
                                                    }>
                                                        {rule.label}
                                                    </span>
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                </div>
                            )}
                        </div>

                        <div>
                            <label className={`mb-2 block text-sm font-medium ${
                                isDark ? "text-white/90" : "text-slate-700"
                            }`}>
                                Confirm New Password
                            </label>
                            <div className="relative group">
                                <div className="absolute inset-y-0 left-0 flex items-center pl-4 pointer-events-none">
                                    <Lock className={`h-5 w-5 transition-colors ${
                                        isDark 
                                            ? "text-white/40 group-focus-within:text-amber-400"
                                            : "text-slate-400 group-focus-within:text-amber-600"
                                    }`} />
                                </div>
                                <input
                                    type={showConfirmPassword ? "text" : "password"}
                                    value={confirmPassword}
                                    onChange={(e) => setConfirmPassword(e.target.value)}
                                    className={`w-full rounded-xl border pl-12 pr-20 py-3.5 transition-all focus:outline-none focus:ring-2 hover:border-white/20 ${
                                        isDark 
                                            ? "border-white/10 bg-white/5 text-white placeholder:text-white/40 focus:border-amber-500/30 focus:ring-amber-500/20"
                                            : "border-slate-200 bg-white text-slate-900 placeholder:text-slate-400 focus:border-amber-300 focus:ring-amber-200"
                                    }`}
                                    placeholder="••••••••"
                                    required
                                />
                                <div className="absolute right-12 top-1/2 transform -translate-y-1/2 flex items-center gap-1">
                                    {confirmPassword && (
                                        <>
                                            {newPassword === confirmPassword ? (
                                                <Check className={`w-4 h-4 ${
                                                    isDark ? "text-emerald-400" : "text-emerald-600"
                                                }`} />
                                            ) : (
                                                <X className={`w-4 h-4 ${
                                                    isDark ? "text-red-400" : "text-red-600"
                                                }`} />
                                            )}
                                        </>
                                    )}
                                </div>
                                <button
                                    type="button"
                                    onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                                    className={`absolute right-4 top-1/2 transform -translate-y-1/2 transition-colors ${
                                        isDark 
                                            ? "text-white/40 hover:text-white/60"
                                            : "text-slate-400 hover:text-slate-600"
                                    }`}
                                >
                                    {showConfirmPassword ? (
                                        <EyeOff className="w-5 h-5" />
                                    ) : (
                                        <Eye className="w-5 h-5" />
                                    )}
                                </button>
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
                                        Resetting password...
                                    </>
                                ) : (
                                    "Reset Password"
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
