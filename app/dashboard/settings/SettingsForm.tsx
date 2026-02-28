'use client'

import { useState } from 'react'
import { Save, Check, User, CreditCard } from 'lucide-react'
import { createClient } from '@/lib/supabase'

export default function SettingsForm({
  profile,
  userEmail,
}: {
  profile: any
  userEmail?: string
}) {
  const [saved, setSaved] = useState(false)
  const [loading, setLoading] = useState(false)
  const [billingLoading, setBillingLoading] = useState(false)
  const [form, setForm] = useState({
    full_name: profile?.full_name || '',
  })

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    try {
      const supabase = createClient()
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) return
      await supabase.from('profiles').upsert({ id: user.id, ...form, updated_at: new Date().toISOString() })
      setSaved(true)
      setTimeout(() => setSaved(false), 2500)
    } finally {
      setLoading(false)
    }
  }

  const handleCheckout = async (plan: 'pro' | 'growth') => {
    setBillingLoading(true)
    try {
      const res = await fetch('/api/stripe/checkout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ plan }),
      })
      const data = await res.json()
      if (data.url) window.location.href = data.url
    } finally {
      setBillingLoading(false)
    }
  }

  const handlePortal = async () => {
    setBillingLoading(true)
    try {
      const res = await fetch('/api/stripe/portal', { method: 'POST' })
      const data = await res.json()
      if (data.url) window.location.href = data.url
    } finally {
      setBillingLoading(false)
    }
  }

  const planLabels: Record<string, string> = {
    free: 'Free',
    pro: 'Pro ($9/mo)',
    growth: 'Growth ($29/mo)',
  }

  return (
    <div className="space-y-6">
      {/* Profile */}
      <section className="bg-white rounded-xl border border-gray-100 p-6">
        <div className="flex items-center gap-2 mb-5">
          <div className="w-7 h-7 bg-indigo-50 rounded-lg flex items-center justify-center">
            <User size={14} className="text-indigo-600" />
          </div>
          <h2 className="text-sm font-semibold text-gray-700">Profile</h2>
        </div>
        <form onSubmit={handleSave} className="space-y-4">
          <div>
            <label className="block text-xs font-medium text-gray-500 mb-1.5">Full name</label>
            <input
              type="text"
              value={form.full_name}
              onChange={e => setForm(f => ({ ...f, full_name: e.target.value }))}
              className="w-full px-3 py-2.5 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
              placeholder="Alex Johnson"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-500 mb-1.5">Email</label>
            <input
              type="email"
              value={userEmail || ''}
              readOnly
              className="w-full px-3 py-2.5 text-sm border border-gray-200 rounded-lg bg-gray-50 text-gray-400 cursor-not-allowed"
            />
          </div>
          <div className="flex justify-end">
            <button
              type="submit"
              disabled={loading}
              className="flex items-center gap-2 bg-indigo-600 text-white px-4 py-2 rounded-lg hover:bg-indigo-700 transition-colors text-sm font-medium disabled:opacity-50"
            >
              {saved ? <><Check size={15} /> Saved!</> : <><Save size={15} /> Save Changes</>}
            </button>
          </div>
        </form>
      </section>

      {/* Billing */}
      <section className="bg-white rounded-xl border border-gray-100 p-6">
        <div className="flex items-center gap-2 mb-5">
          <div className="w-7 h-7 bg-indigo-50 rounded-lg flex items-center justify-center">
            <CreditCard size={14} className="text-indigo-600" />
          </div>
          <h2 className="text-sm font-semibold text-gray-700">Billing</h2>
        </div>

        <div className="mb-5 p-3 bg-gray-50 rounded-lg">
          <div className="text-xs text-gray-500">Current plan</div>
          <div className="text-sm font-semibold text-gray-900 mt-0.5">
            {planLabels[profile?.plan || 'free']}
          </div>
        </div>

        {profile?.stripe_subscription_id ? (
          <button
            onClick={handlePortal}
            disabled={billingLoading}
            className="w-full border border-gray-200 text-gray-700 py-2.5 rounded-lg text-sm font-medium hover:bg-gray-50 disabled:opacity-50 transition-colors"
          >
            {billingLoading ? 'Loading...' : 'Manage billing & subscription'}
          </button>
        ) : (
          <div className="space-y-3">
            <p className="text-sm text-gray-500 mb-4">Upgrade to unlock unlimited contacts, deals, and more.</p>
            <button
              onClick={() => handleCheckout('pro')}
              disabled={billingLoading}
              className="w-full bg-indigo-600 text-white py-2.5 rounded-lg text-sm font-medium hover:bg-indigo-700 disabled:opacity-50 transition-colors"
            >
              {billingLoading ? 'Loading...' : 'Upgrade to Pro — $9/month'}
            </button>
            <button
              onClick={() => handleCheckout('growth')}
              disabled={billingLoading}
              className="w-full border border-gray-200 text-gray-700 py-2.5 rounded-lg text-sm font-medium hover:bg-gray-50 disabled:opacity-50 transition-colors"
            >
              {billingLoading ? 'Loading...' : 'Upgrade to Growth — $29/month'}
            </button>
          </div>
        )}
      </section>
    </div>
  )
}
