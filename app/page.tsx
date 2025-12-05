"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import {
  Activity,
  ArrowRight,
  BadgeCheck,
  Clock3,
  CreditCard,
  Globe2,
  MoonStar,
  Server,
  ShieldCheck,
  Sparkles,
  Sun,
  UserRound,
} from "lucide-react";

type SessionUser = {
  _id: string;
  name: string;
  email: string;
  role: "client" | "sub_client" | "owner";
};

const features = [
  {
    title: "Automated provisioning",
    description: "Connect your providers and let billing, DNS, and SSL run on autopilot.",
    icon: Server,
  },
  {
    title: "Passkey-first security",
    description: "Modern, phishing-resistant auth for every user, backed by device biometrics.",
    icon: ShieldCheck,
  },
  {
    title: "Client-ready portals",
    description: "Granular access for owners, clients, and sub-clients with clear guardrails.",
    icon: Globe2,
  },
  {
    title: "Realtime health & alerts",
    description: "Live service status, usage signals, and smart notifications before issues spread.",
    icon: Activity,
  },
  {
    title: "Billing without friction",
    description: "Card vaulting, invoices, and renewals designed for recurring hosting revenue.",
    icon: CreditCard,
  },
  {
    title: "Operational clarity",
    description: "SLAs, uptime objectives, and response playbooks ready for your team.",
    icon: Clock3,
  },
];

export default function Home() {
  const [user, setUser] = useState<SessionUser | null>(null);
  const [theme, setTheme] = useState<"dark" | "light">("dark");
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    const fetchUser = async () => {
      try {
        const response = await fetch("/api/auth/session");
        const data = await response.json();
        if (data.user) {
          setUser(data.user);
        }
      } catch (error) {
        console.error("Failed to load session", error);
      }
    };

    fetchUser();
  }, []);

  useEffect(() => {
    const storedTheme = localStorage.getItem("theme");
    const prefersDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
    const initial =
      storedTheme === "light" || storedTheme === "dark"
        ? storedTheme
        : prefersDark
          ? "dark"
          : "light";
    setTheme(initial);
    document.documentElement.dataset.theme = initial;
    setMounted(true);
  }, []);

  useEffect(() => {
    if (!mounted) return;
    document.documentElement.dataset.theme = theme;
    localStorage.setItem("theme", theme);
  }, [theme, mounted]);

  const toggleTheme = () => {
    setTheme((prev) => (prev === "dark" ? "light" : "dark"));
  };

  const isDark = theme === "dark";
  const firstName = user?.name?.split(" ")[0];

  return (
    <div className="relative min-h-screen overflow-hidden bg-slate-950 text-slate-50">
      <div className="pointer-events-none absolute inset-0">
        <div className="absolute -left-10 top-10 h-64 w-64 rounded-full bg-amber-500/10 blur-3xl" />
        <div className="absolute bottom-0 right-0 h-80 w-80 rounded-full bg-indigo-500/10 blur-3xl" />
      </div>

      <div className="mx-auto flex max-w-6xl flex-col px-6 pb-24 pt-10 lg:px-8">
        <header
          className={`flex items-center justify-between gap-4 rounded-full border px-4 py-3 backdrop-blur ${
            isDark
              ? "border-white/10 bg-slate-900/60 shadow-lg shadow-amber-500/10"
              : "border-slate-200 bg-white/70 shadow-sm"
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

            {user ? (
              <>
                <div
                  className={`hidden items-center gap-2 rounded-full px-3 py-2 text-xs sm:flex ${
                    isDark ? "bg-slate-800/70 text-slate-200" : "bg-slate-100 text-slate-700"
                  }`}
                >
                  <UserRound className="h-4 w-4" />
                  <span>Hi, {firstName}</span>
                </div>
                <Link
                  href={`/dashboard/${user.role}`}
                  className={`inline-flex items-center gap-2 rounded-full px-4 py-2 font-semibold transition ${
                    isDark
                      ? "bg-white text-slate-950 shadow-lg shadow-amber-500/20 hover:-translate-y-0.5 hover:shadow-amber-500/30"
                      : "bg-slate-900 text-white shadow-sm hover:-translate-y-0.5 hover:shadow-lg hover:shadow-slate-400/30"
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
                  className={`rounded-full px-4 py-2 transition ${
                    isDark
                      ? "text-slate-200 hover:text-white"
                      : "text-slate-700 hover:text-slate-900"
                  }`}
                >
                  Sign in
                </Link>
                <Link
                  href="/register"
                  className={`inline-flex items-center gap-2 rounded-full px-4 py-2 font-semibold transition ${
                    isDark
                      ? "bg-white text-slate-950 shadow-lg shadow-amber-500/20 hover:-translate-y-0.5 hover:shadow-amber-500/30"
                      : "bg-slate-900 text-white shadow-sm hover:-translate-y-0.5 hover:shadow-lg hover:shadow-slate-400/30"
                  }`}
                >
                  Sign up
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </>
            )}
          </div>
        </header>

        <main className="mt-16 grid gap-12 lg:grid-cols-[1.05fr_0.95fr] lg:items-center">
          <section className="space-y-8">
            <div className="space-y-4">
              <p className="inline-flex items-center gap-2 rounded-full bg-white/5 px-3 py-1 text-xs font-medium text-amber-200 ring-1 ring-amber-500/20">
                Built for teams that need uptime, billing, and clarity
              </p>
              <h1 className="text-4xl font-semibold leading-tight text-white sm:text-5xl">
                Launch and scale hosting plans without wrestling your tools.
              </h1>
              <p className="text-lg text-slate-300">
                A focused control plane for provisioning, billing, and access—secure by default
                with passkeys, tailored for modern hosting and MSP teams.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-4">
              <Link
                href="/register"
                className="inline-flex items-center gap-2 rounded-xl bg-white px-5 py-3 text-sm font-semibold text-slate-950 shadow-lg shadow-amber-500/30 transition hover:-translate-y-0.5 hover:shadow-amber-500/40"
              >
                Create your workspace
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href="/login"
                className="inline-flex items-center gap-2 rounded-xl border border-white/10 px-5 py-3 text-sm font-semibold text-slate-100 transition hover:border-white/30 hover:bg-white/5"
              >
                View demo
              </Link>
            </div>

            <div className="flex flex-wrap gap-4 text-sm text-slate-300">
              <span className="inline-flex items-center gap-2 rounded-full border border-white/10 px-3 py-2">
                <BadgeCheck className="h-4 w-4 text-emerald-400" />
                Passkey-first authentication
              </span>
              <span className="inline-flex items-center gap-2 rounded-full border border-white/10 px-3 py-2">
                <ShieldCheck className="h-4 w-4 text-sky-300" />
                Owner / client / sub-client roles
              </span>
              <span className="inline-flex items-center gap-2 rounded-full border border-white/10 px-3 py-2">
                <Clock3 className="h-4 w-4 text-amber-300" />
                Fast setup & migrations
              </span>
            </div>
          </section>

          <section className="relative rounded-2xl border border-white/10 bg-gradient-to-br from-slate-900/70 via-slate-900/40 to-slate-900/20 p-6 shadow-2xl shadow-amber-500/10 backdrop-blur">
            <div className="absolute inset-x-6 top-6 h-px bg-gradient-to-r from-transparent via-white/20 to-transparent" />
            <div className="flex items-center justify-between pb-6">
              <div>
                <p className="text-sm text-slate-300">Live workspace</p>
                <p className="text-lg font-semibold text-white">Atlas Networks</p>
              </div>
              <span className="rounded-full bg-emerald-500/15 px-3 py-1 text-xs font-semibold text-emerald-200">
                Operational
              </span>
            </div>

            <div className="space-y-4">
              <div className="rounded-xl border border-white/5 bg-white/5 p-4">
                <div className="flex items-center justify-between">
                  <p className="text-sm text-slate-300">Provisioning pipeline</p>
                  <span className="text-xs text-emerald-300">Green</span>
                </div>
                <div className="mt-3 h-2 rounded-full bg-white/10">
                  <span className="block h-full w-[82%] rounded-full bg-emerald-400/90" />
                </div>
                <p className="mt-2 text-xs text-slate-400">82% of scheduled jobs completed</p>
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <div className="rounded-xl border border-white/5 bg-white/5 p-4">
                  <div className="flex items-center gap-2 text-sm font-semibold text-white">
                    <ShieldCheck className="h-4 w-4 text-sky-300" />
                    Security posture
                  </div>
                  <p className="mt-2 text-sm text-slate-300">
                    Passkeys required for admin and billing actions.
                  </p>
                  <p className="mt-3 text-xs text-emerald-300">No critical findings</p>
                </div>

                <div className="rounded-xl border border-white/5 bg-white/5 p-4">
                  <div className="flex items-center gap-2 text-sm font-semibold text-white">
                    <CreditCard className="h-4 w-4 text-amber-300" />
                    Billing signals
                  </div>
                  <p className="mt-2 text-sm text-slate-300">
                    Renewals secured and autopay enabled for priority clients.
                  </p>
                  <p className="mt-3 text-xs text-amber-200">12 renewals due this week</p>
                </div>
              </div>
            </div>
          </section>
        </main>

        <section className="mt-16">
          <div className="mb-8 flex items-center justify-between">
            <div>
              <p className="text-sm font-semibold text-amber-200">Why teams choose us</p>
              <h2 className="mt-2 text-2xl font-semibold text-white sm:text-3xl">
                Ops reliability meets customer-grade polish.
              </h2>
            </div>
            <Link
              href="/register"
              className="hidden items-center gap-2 rounded-full border border-white/10 px-4 py-2 text-sm font-semibold text-slate-100 transition hover:border-white/30 hover:bg-white/5 sm:inline-flex"
            >
              Start free
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {features.map((feature) => (
              <div
                key={feature.title}
                className="group rounded-2xl border border-white/10 bg-white/5 p-5 transition hover:-translate-y-1 hover:border-amber-400/40 hover:bg-white/10"
              >
                <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-white/10 text-amber-200 ring-1 ring-white/10">
                  <feature.icon className="h-5 w-5" />
                </div>
                <h3 className="mt-4 text-lg font-semibold text-white">{feature.title}</h3>
                <p className="mt-2 text-sm text-slate-300">{feature.description}</p>
              </div>
            ))}
          </div>
        </section>

        <section className="mt-16 rounded-2xl border border-white/10 bg-gradient-to-r from-slate-900 via-slate-900/60 to-slate-900/30 p-6 shadow-inner shadow-black/30">
          <div className="grid gap-6 lg:grid-cols-[1.2fr_0.8fr] lg:items-center">
            <div>
              <p className="text-sm font-semibold text-amber-200">Simple pricing</p>
              <h3 className="mt-2 text-2xl font-semibold text-white">Start fast, scale fairly.</h3>
              <p className="mt-3 text-sm text-slate-300">
                Launch with core features free for internal teams. Upgrade when you are ready to
                roll out client billing and SLA automation.
              </p>
              <div className="mt-5 flex flex-wrap gap-3 text-xs text-slate-300">
                <span className="inline-flex items-center gap-2 rounded-full border border-white/10 px-3 py-2">
                  <Sparkles className="h-4 w-4 text-amber-300" />
                  Unlimited test workspaces
                </span>
                <span className="inline-flex items-center gap-2 rounded-full border border-white/10 px-3 py-2">
                  <Server className="h-4 w-4 text-sky-300" />
                  Provider integrations included
                </span>
                <span className="inline-flex items-center gap-2 rounded-full border border-white/10 px-3 py-2">
                  <ShieldCheck className="h-4 w-4 text-emerald-300" />
                  Security-first defaults
                </span>
              </div>
            </div>

            <div className="rounded-xl border border-white/10 bg-white/5 p-5 shadow-lg shadow-amber-500/10">
              <div className="flex items-baseline justify-between">
                <div>
                  <p className="text-sm text-slate-300">Growth plan</p>
                  <p className="mt-1 text-3xl font-semibold text-white">
                    $39
                    <span className="text-sm font-normal text-slate-400"> / month</span>
                  </p>
                </div>
                <span className="rounded-full bg-amber-500/20 px-3 py-1 text-xs font-semibold text-amber-50">
                  Popular
                </span>
              </div>
              <ul className="mt-4 space-y-2 text-sm text-slate-200">
                <li className="inline-flex items-center gap-2">
                  <BadgeCheck className="h-4 w-4 text-emerald-300" />
                  Unlimited clients & sub-clients
                </li>
                <li className="inline-flex items-center gap-2">
                  <BadgeCheck className="h-4 w-4 text-emerald-300" />
                  Automated renewals & dunning
                </li>
                <li className="inline-flex items-center gap-2">
                  <BadgeCheck className="h-4 w-4 text-emerald-300" />
                  Uptime reporting & alerts
                </li>
                <li className="inline-flex items-center gap-2">
                  <BadgeCheck className="h-4 w-4 text-emerald-300" />
                  Priority support
                </li>
              </ul>
              <Link
                href="/register"
                className="mt-6 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-white px-4 py-2.5 text-sm font-semibold text-slate-950 shadow-md shadow-amber-500/20 transition hover:-translate-y-0.5 hover:shadow-amber-500/30"
              >
                Start free
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>
        </section>

        <footer className="mt-16 flex flex-col items-center gap-3 border-t border-white/5 pt-8 text-sm text-slate-400 sm:flex-row sm:justify-between">
          <p>ApexHost — secure hosting automation for modern teams.</p>
          <div className="flex items-center gap-4">
            <Link href="/login" className="hover:text-white">
              Status
            </Link>
            <Link href="/register" className="hover:text-white">
              Create account
            </Link>
          </div>
        </footer>
      </div>
    </div>
  );
}

