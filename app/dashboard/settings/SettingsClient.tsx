"use client"

import { useState } from "react"
import { createClient } from "@/lib/supabase"
import { User } from "@supabase/supabase-js"
import { Copy, Check, CreditCard, User as UserIcon, Key } from "lucide-react"
import type { Profile } from "./page"

interface SettingsClientProps {
  user: User
  profile: Profile | null
}

type Plan = "free" | "pro" | "growth"

const PLAN_BADGE: Record<Plan, string> = {
  free: "bg-gray-100 text-gray-600",
  pro: "bg-indigo-100 text-indigo-700",
  growth: "bg-purple-100 text-purple-700",
}

const PLAN_LABEL: Record<Plan, string> = {
  free: "Free",
  pro: "Pro",
  growth: "Growth",
}

function normalizePlan(raw: string | null | undefined): Plan {
  if (raw === "pro") return "pro"
  if (raw === "growth") return "growth"
  return "free"
}

export default function SettingsClient({ user, profile }: SettingsClientProps) {
  const plan = normalizePlan(profile?.plan)

  // Profile form state
  const [fullName, setFullName] = useState(profile?.full_name ?? "")
  const [profileSaving, setProfileSaving] = useState(false)
  const [profileMessage, setProfileMessage] = useState<{
    type: "success" | "error"
    text: string
  } | null>(null)

  // API key copy state
  const [copied, setCopied] = useState(false)

  // Billing loading states
  const [checkoutLoading, setCheckoutLoading] = useState<
    "pro" | "growth" | null
  >(null)
  const [portalLoading, setPortalLoading] = useState(false)

  const handleProfileSave = async (e: React.FormEvent) => {
    e.preventDefault()
    setProfileSaving(true)
    setProfileMessage(null)
    try {
      const supabase = createClient()
      const { error } = await supabase
        .from("profiles")
        .update({ full_name: fullName })
        .eq("id", user.id)
      if (error) throw error
      setProfileMessage({ type: "success", text: "Profile updated successfully." })
    } catch (err: unknown) {
      setProfileMessage({
        type: "error",
        text: err instanceof Error ? err.message : "Failed to update profile.",
      })
    } finally {
      setProfileSaving(false)
    }
  }

  const handleCopyApiKey = async () => {
    const key = profile?.api_key
    if (!key) return
    try {
      await navigator.clipboard.writeText(key)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch {
      // fallback: select + execCommand
    }
  }

  const handleCheckout = async (targetPlan: "pro" | "growth") => {
    setCheckoutLoading(targetPlan)
    try {
      const res = await fetch("/api/stripe/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ plan: targetPlan }),
      })
      if (!res.ok) {
        const body = await res.json().catch(() => ({}))
        throw new Error(body?.error ?? "Failed to start checkout")
      }
      const { url } = await res.json()
      if (url) window.location.href = url
    } catch (err: unknown) {
      alert(err instanceof Error ? err.message : "Something went wrong.")
    } finally {
      setCheckoutLoading(null)
    }
  }

  const handlePortal = async () => {
    setPortalLoading(true)
    try {
      const res = await fetch("/api/stripe/portal", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
      })
      if (!res.ok) {
        const body = await res.json().catch(() => ({}))
        throw new Error(body?.error ?? "Failed to open billing portal")
      }
      const { url } = await res.json()
      if (url) window.location.href = url
    } catch (err: unknown) {
      alert(err instanceof Error ? err.message : "Something went wrong.")
    } finally {
      setPortalLoading(false)
    }
  }

  return (
    <div className="max-w-2xl space-y-8">
      {/* Page header */}
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Settings</h1>
        <p className="text-sm text-gray-500 mt-1">
          Manage your profile, API access, and billing.
        </p>
      </div>

      {/* Profile section */}
      <section className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
        <div className="flex items-center gap-3 px-6 py-4 border-b border-gray-100">
          <div className="h-8 w-8 rounded-full bg-indigo-100 flex items-center justify-center">
            <UserIcon className="h-4 w-4 text-indigo-600" />
          </div>
          <h2 className="text-base font-semibold text-gray-900">Profile</h2>
        </div>

        <form onSubmit={handleProfileSave} className="p-6 space-y-5">
          {/* Full name */}
          <div>
            <label
              htmlFor="full_name"
              className="block text-sm font-medium text-gray-700 mb-1"
            >
              Full Name
            </label>
            <input
              id="full_name"
              type="text"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              placeholder="Your full name"
              className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
            />
          </div>

          {/* Email (read-only) */}
          <div>
            <label
              htmlFor="email"
              className="block text-sm font-medium text-gray-700 mb-1"
            >
              Email
            </label>
            <input
              id="email"
              type="email"
              value={user.email ?? ""}
              readOnly
              disabled
              className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm bg-gray-50 text-gray-500 cursor-not-allowed"
            />
            <p className="mt-1 text-xs text-gray-400">
              Email cannot be changed here.
            </p>
          </div>

          {/* Plan badge */}
          <div>
            <span className="block text-sm font-medium text-gray-700 mb-1">
              Current Plan
            </span>
            <span
              className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold uppercase tracking-wide ${PLAN_BADGE[plan]}`}
            >
              {PLAN_LABEL[plan]}
            </span>
          </div>

          {/* Save feedback */}
          {profileMessage && (
            <p
              className={`text-sm px-3 py-2 rounded-lg border ${
                profileMessage.type === "success"
                  ? "text-green-700 bg-green-50 border-green-200"
                  : "text-red-600 bg-red-50 border-red-200"
              }`}
            >
              {profileMessage.text}
            </p>
          )}

          <div className="flex justify-end">
            <button
              type="submit"
              disabled={profileSaving}
              className="px-4 py-2 text-sm font-medium text-white bg-indigo-600 rounded-lg hover:bg-indigo-700 transition-colors disabled:opacity-60 disabled:cursor-not-allowed"
            >
              {profileSaving ? "Saving..." : "Save Changes"}
            </button>
          </div>
        </form>
      </section>

      {/* API Key section */}
      <section className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
        <div className="flex items-center gap-3 px-6 py-4 border-b border-gray-100">
          <div className="h-8 w-8 rounded-full bg-indigo-100 flex items-center justify-center">
            <Key className="h-4 w-4 text-indigo-600" />
          </div>
          <h2 className="text-base font-semibold text-gray-900">API Key</h2>
        </div>

        <div className="p-6">
          {profile?.api_key ? (
            <div className="space-y-3">
              <p className="text-sm text-gray-600">
                Use this key to authenticate API requests. Keep it secret.
              </p>
              <div className="flex items-center gap-2">
                <code className="flex-1 px-3 py-2 bg-gray-50 border border-gray-200 rounded-lg text-xs font-mono text-gray-700 truncate">
                  {profile.api_key}
                </code>
                <button
                  type="button"
                  onClick={handleCopyApiKey}
                  className="flex items-center gap-1.5 px-3 py-2 text-sm font-medium text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200 transition-colors flex-shrink-0"
                  aria-label="Copy API key"
                >
                  {copied ? (
                    <>
                      <Check className="h-4 w-4 text-green-600" />
                      <span className="text-green-700">Copied!</span>
                    </>
                  ) : (
                    <>
                      <Copy className="h-4 w-4" />
                      Copy
                    </>
                  )}
                </button>
              </div>
            </div>
          ) : (
            <p className="text-sm text-gray-400 italic">
              No API key found. Contact support if you need API access.
            </p>
          )}
        </div>
      </section>

      {/* Billing section */}
      <section className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
        <div className="flex items-center gap-3 px-6 py-4 border-b border-gray-100">
          <div className="h-8 w-8 rounded-full bg-indigo-100 flex items-center justify-center">
            <CreditCard className="h-4 w-4 text-indigo-600" />
          </div>
          <h2 className="text-base font-semibold text-gray-900">Billing</h2>
        </div>

        <div className="p-6 space-y-5">
          {/* Current plan */}
          <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg border border-gray-200">
            <div>
              <p className="text-sm font-medium text-gray-900">
                Current Plan
              </p>
              <p className="text-xs text-gray-500 mt-0.5">
                {plan === "free"
                  ? "Upgrade to unlock more contacts and features."
                  : plan === "pro"
                  ? "You have access to all Pro features."
                  : "You have access to all Growth features."}
              </p>
            </div>
            <span
              className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold uppercase tracking-wide ${PLAN_BADGE[plan]}`}
            >
              {PLAN_LABEL[plan]}
            </span>
          </div>

          {/* Plan feature comparison (free plan) */}
          {plan === "free" && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {/* Pro upgrade card */}
              <div className="relative rounded-xl border-2 border-indigo-200 bg-indigo-50 p-5 flex flex-col gap-3">
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <span className="text-sm font-bold text-indigo-800">
                      Pro
                    </span>
                    <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-indigo-200 text-indigo-800">
                      Popular
                    </span>
                  </div>
                  <ul className="space-y-1 text-xs text-indigo-700">
                    <li>Up to 5,000 contacts</li>
                    <li>Unlimited companies</li>
                    <li>Email sequences</li>
                    <li>API access</li>
                  </ul>
                </div>
                <button
                  onClick={() => handleCheckout("pro")}
                  disabled={checkoutLoading !== null}
                  className="mt-auto w-full px-4 py-2 text-sm font-medium text-white bg-indigo-600 rounded-lg hover:bg-indigo-700 transition-colors disabled:opacity-60 disabled:cursor-not-allowed"
                >
                  {checkoutLoading === "pro"
                    ? "Redirecting..."
                    : "Upgrade to Pro"}
                </button>
              </div>

              {/* Growth upgrade card */}
              <div className="relative rounded-xl border-2 border-purple-200 bg-purple-50 p-5 flex flex-col gap-3">
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <span className="text-sm font-bold text-purple-800">
                      Growth
                    </span>
                  </div>
                  <ul className="space-y-1 text-xs text-purple-700">
                    <li>Unlimited contacts</li>
                    <li>Advanced analytics</li>
                    <li>Priority support</li>
                    <li>Custom integrations</li>
                  </ul>
                </div>
                <button
                  onClick={() => handleCheckout("growth")}
                  disabled={checkoutLoading !== null}
                  className="mt-auto w-full px-4 py-2 text-sm font-medium text-white bg-purple-600 rounded-lg hover:bg-purple-700 transition-colors disabled:opacity-60 disabled:cursor-not-allowed"
                >
                  {checkoutLoading === "growth"
                    ? "Redirecting..."
                    : "Upgrade to Growth"}
                </button>
              </div>
            </div>
          )}

          {/* Paid plan: manage billing */}
          {plan !== "free" && (
            <div className="flex items-center justify-between">
              <p className="text-sm text-gray-600">
                Manage your subscription, invoices, and payment method through
                the Stripe billing portal.
              </p>
              <button
                onClick={handlePortal}
                disabled={portalLoading}
                className="ml-4 flex-shrink-0 px-4 py-2 text-sm font-medium text-indigo-700 bg-indigo-50 border border-indigo-200 rounded-lg hover:bg-indigo-100 transition-colors disabled:opacity-60 disabled:cursor-not-allowed"
              >
                {portalLoading ? "Opening..." : "Manage Billing"}
              </button>
            </div>
          )}
        </div>
      </section>
    </div>
  )
}
