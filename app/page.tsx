import Link from "next/link"
import { Users, Building2, TrendingUp, Code, Zap, Shield } from "lucide-react"

const features = [
  {
    icon: Users,
    title: "Contacts",
    description: "Organize and track every contact with rich profiles, notes, and activity history.",
  },
  {
    icon: Building2,
    title: "Companies",
    description: "Link contacts to companies and get a full picture of every account relationship.",
  },
  {
    icon: TrendingUp,
    title: "Pipeline",
    description: "Visual deal pipeline to track every opportunity from lead to closed-won.",
  },
  {
    icon: Code,
    title: "API Access",
    description: "Full REST API so you can integrate Henry CRM with your existing tools and workflows.",
  },
  {
    icon: Zap,
    title: "Lightning Fast",
    description: "Built for speed. No bloated dashboards — just instant access to what you need.",
  },
  {
    icon: Shield,
    title: "Secure",
    description: "Row-level security, encrypted data at rest, and SOC 2-ready infrastructure.",
  },
]

const plans = [
  {
    name: "Free",
    price: "$0",
    period: "/mo",
    description: "Perfect for getting started.",
    features: ["100 contacts", "10 deals", "Basic pipeline", "Email support"],
    cta: "Get Started Free",
    href: "/signup",
    highlighted: false,
  },
  {
    name: "Pro",
    price: "$9",
    period: "/mo",
    description: "Everything you need to grow.",
    features: [
      "Unlimited contacts",
      "Unlimited deals",
      "Advanced pipeline",
      "API access",
      "Priority email support",
    ],
    cta: "Start Pro Trial",
    href: "/signup",
    highlighted: true,
  },
  {
    name: "Growth",
    price: "$29",
    period: "/mo",
    description: "For teams ready to scale.",
    features: [
      "Everything in Pro",
      "Priority support",
      "Custom fields",
      "Team members",
      "Dedicated onboarding",
    ],
    cta: "Start Growth Trial",
    href: "/signup",
    highlighted: false,
  },
]

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-white">
      {/* Nav */}
      <nav className="sticky top-0 z-50 border-b border-gray-100 bg-white/80 backdrop-blur-sm">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-4">
          <Link href="/" className="text-xl font-bold text-indigo-600">
            Henry CRM
          </Link>
          <div className="flex items-center gap-3">
            <Link
              href="/login"
              className="rounded-lg px-4 py-2 text-sm font-medium text-gray-600 transition-colors hover:text-gray-900"
            >
              Login
            </Link>
            <Link
              href="/signup"
              className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-indigo-700"
            >
              Start Free
            </Link>
          </div>
        </div>
      </nav>

      {/* Hero */}
      <section className="mx-auto max-w-7xl px-6 pb-24 pt-20 text-center">
        <div className="mx-auto max-w-3xl">
          <div className="mb-6 inline-flex items-center rounded-full border border-indigo-100 bg-indigo-50 px-4 py-1.5 text-sm font-medium text-indigo-700">
            Simple CRM. Zero enterprise bloat.
          </div>
          <h1 className="mb-6 text-5xl font-extrabold leading-tight tracking-tight text-gray-900 sm:text-6xl">
            Sales CRM for{" "}
            <span className="text-indigo-600">Indie Hackers</span>
          </h1>
          <p className="mb-10 text-xl leading-relaxed text-gray-500">
            Track contacts, manage companies, close deals — without the enterprise bloat.
          </p>
          <div className="flex flex-col items-center justify-center gap-4 sm:flex-row">
            <Link
              href="/signup"
              className="w-full rounded-xl bg-indigo-600 px-8 py-3.5 text-base font-semibold text-white shadow-sm transition-colors hover:bg-indigo-700 sm:w-auto"
            >
              Start for Free
            </Link>
            <Link
              href="#features"
              className="w-full rounded-xl border border-gray-200 px-8 py-3.5 text-base font-semibold text-gray-700 transition-colors hover:border-gray-300 hover:bg-gray-50 sm:w-auto"
            >
              View Demo
            </Link>
          </div>
        </div>

        {/* Hero visual placeholder */}
        <div className="mx-auto mt-16 max-w-5xl rounded-2xl border border-gray-100 bg-gradient-to-br from-indigo-50 to-white p-1 shadow-xl">
          <div className="h-80 rounded-xl bg-gradient-to-br from-indigo-100/60 to-indigo-50/30 flex items-center justify-center">
            <div className="text-center">
              <TrendingUp className="mx-auto mb-3 h-12 w-12 text-indigo-400" />
              <p className="text-sm font-medium text-indigo-500">Your pipeline, at a glance</p>
            </div>
          </div>
        </div>
      </section>

      {/* Features */}
      <section id="features" className="bg-gray-50 py-24">
        <div className="mx-auto max-w-7xl px-6">
          <div className="mb-16 text-center">
            <h2 className="mb-4 text-3xl font-bold text-gray-900 sm:text-4xl">
              Everything you need. Nothing you don&apos;t.
            </h2>
            <p className="mx-auto max-w-xl text-lg text-gray-500">
              Henry CRM is built for founders and indie hackers who want to move fast and close deals.
            </p>
          </div>
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {features.map((feature) => {
              const Icon = feature.icon
              return (
                <div
                  key={feature.title}
                  className="rounded-2xl border border-gray-100 bg-white p-8 shadow-sm transition-shadow hover:shadow-md"
                >
                  <div className="mb-4 inline-flex h-12 w-12 items-center justify-center rounded-xl bg-indigo-50">
                    <Icon className="h-6 w-6 text-indigo-600" />
                  </div>
                  <h3 className="mb-2 text-lg font-semibold text-gray-900">{feature.title}</h3>
                  <p className="text-gray-500 leading-relaxed">{feature.description}</p>
                </div>
              )
            })}
          </div>
        </div>
      </section>

      {/* Pricing */}
      <section id="pricing" className="py-24">
        <div className="mx-auto max-w-7xl px-6">
          <div className="mb-16 text-center">
            <h2 className="mb-4 text-3xl font-bold text-gray-900 sm:text-4xl">
              Simple, honest pricing
            </h2>
            <p className="mx-auto max-w-xl text-lg text-gray-500">
              Start free, upgrade when you&apos;re ready. No hidden fees, no annual lock-in.
            </p>
          </div>
          <div className="grid gap-8 lg:grid-cols-3">
            {plans.map((plan) => (
              <div
                key={plan.name}
                className={`relative rounded-2xl p-8 ${
                  plan.highlighted
                    ? "bg-indigo-600 text-white shadow-2xl ring-1 ring-indigo-600"
                    : "border border-gray-100 bg-white shadow-sm"
                }`}
              >
                {plan.highlighted && (
                  <div className="absolute -top-4 left-1/2 -translate-x-1/2">
                    <span className="rounded-full bg-indigo-500 px-4 py-1 text-xs font-semibold uppercase tracking-wide text-white shadow">
                      Most Popular
                    </span>
                  </div>
                )}
                <div className="mb-6">
                  <h3
                    className={`mb-1 text-lg font-semibold ${
                      plan.highlighted ? "text-white" : "text-gray-900"
                    }`}
                  >
                    {plan.name}
                  </h3>
                  <p
                    className={`mb-4 text-sm ${
                      plan.highlighted ? "text-indigo-200" : "text-gray-500"
                    }`}
                  >
                    {plan.description}
                  </p>
                  <div className="flex items-baseline gap-1">
                    <span
                      className={`text-4xl font-extrabold ${
                        plan.highlighted ? "text-white" : "text-gray-900"
                      }`}
                    >
                      {plan.price}
                    </span>
                    <span
                      className={`text-sm font-medium ${
                        plan.highlighted ? "text-indigo-200" : "text-gray-500"
                      }`}
                    >
                      {plan.period}
                    </span>
                  </div>
                </div>
                <ul className="mb-8 space-y-3">
                  {plan.features.map((f) => (
                    <li key={f} className="flex items-start gap-2.5">
                      <svg
                        className={`mt-0.5 h-4 w-4 shrink-0 ${
                          plan.highlighted ? "text-indigo-300" : "text-indigo-500"
                        }`}
                        fill="none"
                        viewBox="0 0 24 24"
                        stroke="currentColor"
                        strokeWidth={2.5}
                      >
                        <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                      </svg>
                      <span
                        className={`text-sm ${
                          plan.highlighted ? "text-indigo-100" : "text-gray-600"
                        }`}
                      >
                        {f}
                      </span>
                    </li>
                  ))}
                </ul>
                <Link
                  href={plan.href}
                  className={`block w-full rounded-xl py-3 text-center text-sm font-semibold transition-colors ${
                    plan.highlighted
                      ? "bg-white text-indigo-600 hover:bg-indigo-50"
                      : "bg-indigo-600 text-white hover:bg-indigo-700"
                  }`}
                >
                  {plan.cta}
                </Link>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-gray-100 bg-gray-50 py-10">
        <div className="mx-auto max-w-7xl px-6 text-center">
          <p className="text-sm text-gray-400">
            &copy; {new Date().getFullYear()} Henry CRM. Built for indie hackers, by indie hackers.
          </p>
        </div>
      </footer>
    </div>
  )
}
