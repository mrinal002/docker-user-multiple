"use client";

import { FormEvent, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
    Check,
    Loader2,
    Lock,
    Mail,
    User,
    UserPlus,
    X,
    Eye,
    EyeOff,
} from "lucide-react";
import { useTheme } from "@/lib/theme";

export default function RegisterPage() {
    const router = useRouter();
    const { theme } = useTheme();
    const isDark = theme === "dark";
    const [name, setName] = useState("");
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [confirmPassword, setConfirmPassword] = useState("");
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);
    const [showPassword, setShowPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);

    const getPasswordStrength = (pwd: string) => {
        let strength = 0;
        if (pwd.length >= 8) strength++;
        if (/[a-z]/.test(pwd)) strength++;
        if (/[A-Z]/.test(pwd)) strength++;
        if (/[0-9]/.test(pwd)) strength++;
        if (/[^a-zA-Z0-9]/.test(pwd)) strength++;
        return strength;
    };

    const passwordStrength = getPasswordStrength(password);
    const strengthColors = isDark 
        ? ["bg-slate-600", "bg-red-400", "bg-orange-400", "bg-yellow-400", "bg-emerald-400"]
        : ["bg-gray-300", "bg-red-500", "bg-orange-500", "bg-yellow-500", "bg-green-500"];
    const strengthLabels = ["", "Weak", "Fair", "Good", "Strong"];

    // Password validation requirements
    const validationRules = [
        { test: (pwd: string) => pwd.length >= 8, label: "At least 8 characters", met: password.length >= 8 },
        { test: (pwd: string) => /[a-z]/.test(pwd), label: "One lowercase letter", met: /[a-z]/.test(password) },
        { test: (pwd: string) => /[A-Z]/.test(pwd), label: "One uppercase letter", met: /[A-Z]/.test(password) },
        { test: (pwd: string) => /[0-9]/.test(pwd), label: "One number", met: /[0-9]/.test(password) },
        { test: (pwd: string) => /[^a-zA-Z0-9]/.test(pwd), label: "One special character", met: /[^a-zA-Z0-9]/.test(password) },
    ];

    const handleSubmit = async (e: FormEvent) => {
        e.preventDefault();
        setError("");

        if (password !== confirmPassword) {
            setError("Passwords do not match");
            return;
        }

        setLoading(true);

        try {
            const response = await fetch("/api/auth/register", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ name, email, password }),
            });

            const data = await response.json();

            if (data.success) {
                router.push("/dashboard/client");
            } else {
                setError(data.error || "Registration failed");
            }
        } catch (err) {
            setError("An error occurred. Please try again.");
        } finally {
            setLoading(false);
        }
    };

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
                        Start Your Journey
                    </div>
                    <h1 className={`text-4xl font-bold lg:text-5xl ${
                        isDark ? "text-white" : "text-slate-900"
                    }`}>
                        Create your
                        <span className={`block bg-gradient-to-r bg-clip-text text-transparent ${
                            isDark 
                                ? "from-amber-300 to-orange-400" 
                                : "from-amber-600 to-orange-600"
                        }`}>
                            ApexHost Account
                        </span>
                    </h1>
                    <p className={`text-lg leading-relaxed lg:text-xl ${
                        isDark ? "text-white/70" : "text-slate-600"
                    }`}>
                        Launch your hosting business with enterprise-grade tools, automated billing, and seamless client management.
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
                                isDark ? "bg-emerald-500/10" : "bg-emerald-100"
                            }`}>
                                <div className={`h-2 w-2 rounded-full ${
                                    isDark ? "bg-emerald-400" : "bg-emerald-500"
                                }`}></div>
                            </div>
                            <div className="flex-1">
                                <h3 className={`font-semibold mb-1 ${
                                    isDark ? "text-white" : "text-slate-900"
                                }`}>Multi-Role Support</h3>
                                <p className={`text-sm ${
                                    isDark ? "text-white/60" : "text-slate-600"
                                }`}>Owner, Client, and Sub-client roles</p>
                            </div>
                        </div>
                        <div className={`flex items-start gap-4 rounded-xl border p-4 backdrop-blur-sm transition-all hover:border-white/20 hover:bg-white/10 ${
                            isDark 
                                ? "border-white/10 bg-white/5 hover:border-white/20"
                                : "border-slate-200 bg-white/50 hover:border-slate-300 hover:bg-white/70"
                        }`}>
                            <div className={`flex h-10 w-10 items-center justify-center rounded-lg ${
                                isDark ? "bg-blue-500/10" : "bg-blue-100"
                            }`}>
                                <div className={`h-2 w-2 rounded-full ${
                                    isDark ? "bg-blue-400" : "bg-blue-500"
                                }`}></div>
                            </div>
                            <div className="flex-1">
                                <h3 className={`font-semibold mb-1 ${
                                    isDark ? "text-white" : "text-slate-900"
                                }`}>Automated Billing</h3>
                                <p className={`text-sm ${
                                    isDark ? "text-white/60" : "text-slate-600"
                                }`}>Built-in invoicing and payment processing</p>
                            </div>
                        </div>
                        <div className={`flex items-start gap-4 rounded-xl border p-4 backdrop-blur-sm transition-all hover:border-white/20 hover:bg-white/10 ${
                            isDark 
                                ? "border-white/10 bg-white/5 hover:border-white/20"
                                : "border-slate-200 bg-white/50 hover:border-slate-300 hover:bg-white/70"
                        }`}>
                            <div className={`flex h-10 w-10 items-center justify-center rounded-lg ${
                                isDark ? "bg-purple-500/10" : "bg-purple-100"
                            }`}>
                                <div className={`h-2 w-2 rounded-full ${
                                    isDark ? "bg-purple-400" : "bg-purple-500"
                                }`}></div>
                            </div>
                            <div className="flex-1">
                                <h3 className={`font-semibold mb-1 ${
                                    isDark ? "text-white" : "text-slate-900"
                                }`}>Passkey Security</h3>
                                <p className={`text-sm ${
                                    isDark ? "text-white/60" : "text-slate-600"
                                }`}>Passwordless authentication ready</p>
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
                            <UserPlus className={`w-8 h-8 ${
                                isDark ? "text-amber-300" : "text-amber-600"
                            }`} />
                        </div>
                        <h2 className={`text-3xl font-bold mb-2 ${
                            isDark ? "text-white" : "text-slate-900"
                        }`}>
                            Create Account
                        </h2>
                        <p className={isDark ? "text-white/60" : "text-slate-600"}>
                            Start your hosting business journey today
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
                        <div className="space-y-5">
                            <div>
                                <label className={`mb-2 block text-sm font-medium ${
                                    isDark ? "text-white/90" : "text-slate-700"
                                }`}>
                                    Full Name
                                </label>
                                <div className="relative group">
                                    <div className="absolute inset-y-0 left-0 flex items-center pl-4 pointer-events-none">
                                        <User className={`h-5 w-5 transition-colors ${
                                            isDark 
                                                ? "text-white/40 group-focus-within:text-amber-400"
                                                : "text-slate-400 group-focus-within:text-amber-600"
                                        }`} />
                                    </div>
                                    <input
                                        type="text"
                                        value={name}
                                        onChange={(e) => setName(e.target.value)}
                                        className={`w-full rounded-xl border pl-12 pr-4 py-3.5 transition-all focus:outline-none focus:ring-2 hover:border-white/20 ${
                                            isDark 
                                                ? "border-white/10 bg-white/5 text-white placeholder:text-white/40 focus:border-amber-500/30 focus:ring-amber-500/20"
                                                : "border-slate-200 bg-white text-slate-900 placeholder:text-slate-400 focus:border-amber-300 focus:ring-amber-200"
                                        }`}
                                        placeholder="John Doe"
                                        required
                                    />
                                </div>
                            </div>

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

                            <div>
                                <label className={`mb-2 block text-sm font-medium ${
                                    isDark ? "text-white/90" : "text-slate-700"
                                }`}>
                                    Password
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
                                        type={showPassword ? "text" : "password"}
                                        value={password}
                                        onChange={(e) => setPassword(e.target.value)}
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
                                        onClick={() => setShowPassword(!showPassword)}
                                        className={`absolute right-4 top-1/2 transform -translate-y-1/2 transition-colors ${
                                            isDark 
                                                ? "text-white/40 hover:text-white/60"
                                                : "text-slate-400 hover:text-slate-600"
                                        }`}
                                    >
                                        {showPassword ? (
                                            <EyeOff className="w-5 h-5" />
                                        ) : (
                                            <Eye className="w-5 h-5" />
                                        )}
                                    </button>
                                </div>
                                {password && (
                                    <div className="mt-3 space-y-3">
                                        <div className="mb-2 flex gap-1">
                                            {[1, 2, 3, 4].map((level) => (
                                                <div
                                                    key={level}
                                                    className={`h-1.5 flex-1 rounded-full transition-colors ${
                                                        level <= passwordStrength ? strengthColors[passwordStrength] : isDark ? "bg-white/20" : "bg-slate-200"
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
                                                passwordStrength === 2 ? "text-orange-500" : 
                                                passwordStrength === 1 ? "text-red-500" : isDark ? "text-white/40" : "text-slate-400"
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
                                    Confirm Password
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
                                                {password === confirmPassword ? (
                                                    <Check className={`h-4 w-4 ${
                                                        isDark ? "text-emerald-400" : "text-emerald-600"
                                                    }`} />
                                                ) : (
                                                    <X className={`h-4 w-4 ${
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
                                        Creating account...
                                    </>
                                ) : (
                                    "Create Account"
                                )}
                            </div>
                        </button>
                    </form>

                    <div className="mt-8 text-center text-sm">
                        <p className={isDark ? "text-white/60" : "text-slate-600"}>
                            Already have an account?{" "}
                            <Link
                                href="/login"
                                className={`font-semibold transition-colors ${
                                    isDark 
                                        ? "text-white hover:text-amber-200"
                                        : "text-slate-900 hover:text-amber-600"
                                }`}
                            >
                                Sign in here
                            </Link>
                        </p>
                    </div>
                </div>
            </div>
        </div>
    );
}
