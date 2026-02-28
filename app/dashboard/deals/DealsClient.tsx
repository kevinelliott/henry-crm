"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { createClient } from "@/lib/supabase"
import { User, Building2, ChevronLeft, ChevronRight, Plus, X } from "lucide-react"

type Deal = {
  id: string
  title: string
  value: number
  stage: "lead" | "qualified" | "proposal" | "won" | "lost"
  contacts?: { full_name: string } | null
  companies?: { name: string } | null
}

type Contact = { id: string; full_name: string }
type Company = { id: string; name: string }

type Props = {
  deals: Deal[]
  contacts: Contact[]
  companies: Company[]
  userId: string
}

const STAGES: { key: Deal["stage"]; label: string; headerClass: string }[] = [
  { key: "lead",      label: "Lead",      headerClass: "bg-blue-100 text-blue-800"     },
  { key: "qualified", label: "Qualified", headerClass: "bg-yellow-100 text-yellow-800" },
  { key: "proposal",  label: "Proposal",  headerClass: "bg-purple-100 text-purple-800" },
  { key: "won",       label: "Won",       headerClass: "bg-green-100 text-green-800"   },
  { key: "lost",      label: "Lost",      headerClass: "bg-red-100 text-red-800"       },
]

const STAGE_KEYS = STAGES.map((s) => s.key)

function formatCurrency(value: number): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  }).format(value)
}

const defaultForm = {
  title: "",
  value: "",
  stage: "lead" as Deal["stage"],
  contact_id: "",
  company_id: "",
  notes: "",
}

export default function DealsClient({ deals: initialDeals, contacts, companies, userId }: Props) {
  const router = useRouter()
  const [deals, setDeals] = useState<Deal[]>(initialDeals)
  const [modalOpen, setModalOpen] = useState(false)
  const [form, setForm] = useState(defaultForm)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const dealsByStage = (stage: Deal["stage"]) => deals.filter((d) => d.stage === stage)

  const stageTotal = (stage: Deal["stage"]) =>
    dealsByStage(stage).reduce((sum, d) => sum + (d.value || 0), 0)

  async function moveStage(deal: Deal, direction: "prev" | "next") {
    const currentIndex = STAGE_KEYS.indexOf(deal.stage)
    const newIndex = direction === "prev" ? currentIndex - 1 : currentIndex + 1
    if (newIndex < 0 || newIndex >= STAGE_KEYS.length) return

    const newStage = STAGE_KEYS[newIndex]

    setDeals((prev) =>
      prev.map((d) => (d.id === deal.id ? { ...d, stage: newStage } : d))
    )

    try {
      const res = await fetch(`/api/v1/deals/${deal.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ stage: newStage }),
      })
      if (!res.ok) throw new Error("Failed to update stage")
      router.refresh()
    } catch {
      setDeals((prev) =>
        prev.map((d) => (d.id === deal.id ? { ...d, stage: deal.stage } : d))
      )
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setSubmitting(true)
    setError(null)

    try {
      const body: Record<string, unknown> = {
        title: form.title,
        value: form.value ? Number(form.value) : 0,
        stage: form.stage,
        notes: form.notes || null,
        user_id: userId,
      }
      if (form.contact_id) body.contact_id = form.contact_id
      if (form.company_id) body.company_id = form.company_id

      const res = await fetch("/api/v1/deals", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      })

      if (!res.ok) {
        const data = await res.json().catch(() => ({}))
        throw new Error(data?.error || "Failed to create deal")
      }

      setModalOpen(false)
      setForm(defaultForm)
      router.refresh()
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Something went wrong")
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="p-6 min-h-screen bg-white">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Deals</h1>
          <p className="text-sm text-gray-500 mt-0.5">Track your pipeline by stage</p>
        </div>
        <button
          onClick={() => setModalOpen(true)}
          className="inline-flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-medium px-4 py-2 rounded-lg transition-colors"
        >
          <Plus className="w-4 h-4" />
          Add Deal
        </button>
      </div>

      {/* Kanban Board */}
      <div className="overflow-x-auto pb-4">
        <div className="flex gap-4" style={{ minWidth: "max-content" }}>
          {STAGES.map((stage) => {
            const stageDeals = dealsByStage(stage.key)
            const stageIndex = STAGE_KEYS.indexOf(stage.key)

            return (
              <div
                key={stage.key}
                className="min-w-[280px] w-[280px] flex flex-col bg-gray-100 rounded-xl"
              >
                {/* Column Header */}
                <div className="p-3 border-b border-gray-200">
                  <div className="flex items-center justify-between">
                    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold ${stage.headerClass}`}>
                      {stage.label}
                    </span>
                    <span className="text-xs font-medium text-gray-500 bg-gray-200 rounded-full px-2 py-0.5">
                      {stageDeals.length}
                    </span>
                  </div>
                  <p className="text-xs text-gray-500 mt-1.5 font-medium">
                    {formatCurrency(stageTotal(stage.key))}
                  </p>
                </div>

                {/* Cards */}
                <div className="flex flex-col gap-2 p-2 overflow-y-auto max-h-[calc(100vh-220px)]">
                  {stageDeals.length === 0 && (
                    <p className="text-xs text-gray-400 text-center py-6">No deals</p>
                  )}
                  {stageDeals.map((deal) => (
                    <div
                      key={deal.id}
                      className="bg-white rounded-lg shadow-sm border border-gray-200 p-3 hover:shadow-md transition-shadow"
                    >
                      <p className="font-semibold text-gray-900 text-sm leading-snug mb-1">
                        {deal.title}
                      </p>
                      <p className="text-indigo-600 font-bold text-sm mb-2">
                        {formatCurrency(deal.value || 0)}
                      </p>

                      <div className="space-y-1 mb-3">
                        {deal.contacts?.full_name && (
                          <div className="flex items-center gap-1.5 text-xs text-gray-500">
                            <User className="w-3 h-3 shrink-0" />
                            <span className="truncate">{deal.contacts.full_name}</span>
                          </div>
                        )}
                        {deal.companies?.name && (
                          <div className="flex items-center gap-1.5 text-xs text-gray-500">
                            <Building2 className="w-3 h-3 shrink-0" />
                            <span className="truncate">{deal.companies.name}</span>
                          </div>
                        )}
                      </div>

                      {/* Stage Move Buttons */}
                      <div className="flex gap-1">
                        <button
                          onClick={() => moveStage(deal, "prev")}
                          disabled={stageIndex === 0}
                          title="Move to previous stage"
                          className="flex items-center justify-center w-7 h-7 rounded border border-gray-200 text-gray-400 hover:text-gray-700 hover:border-gray-400 disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
                        >
                          <ChevronLeft className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => moveStage(deal, "next")}
                          disabled={stageIndex === STAGE_KEYS.length - 1}
                          title="Move to next stage"
                          className="flex items-center justify-center w-7 h-7 rounded border border-gray-200 text-gray-400 hover:text-gray-700 hover:border-gray-400 disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
                        >
                          <ChevronRight className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )
          })}
        </div>
      </div>

      {/* Add Deal Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center">
          <div
            className="absolute inset-0 bg-black/40"
            onClick={() => { setModalOpen(false); setForm(defaultForm); setError(null) }}
          />
          <div className="relative bg-white rounded-2xl shadow-xl w-full max-w-md mx-4 p-6">
            <div className="flex items-center justify-between mb-5">
              <h2 className="text-lg font-bold text-gray-900">Add Deal</h2>
              <button
                onClick={() => { setModalOpen(false); setForm(defaultForm); setError(null) }}
                className="text-gray-400 hover:text-gray-600 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {error && (
              <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg text-sm text-red-700">
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              {/* Title */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Title <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={form.title}
                  onChange={(e) => setForm({ ...form, title: e.target.value })}
                  placeholder="Deal title"
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                />
              </div>

              {/* Value */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Value
                </label>
                <input
                  type="number"
                  min="0"
                  step="1"
                  value={form.value}
                  onChange={(e) => setForm({ ...form, value: e.target.value })}
                  placeholder="0"
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                />
              </div>

              {/* Stage */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Stage
                </label>
                <select
                  value={form.stage}
                  onChange={(e) => setForm({ ...form, stage: e.target.value as Deal["stage"] })}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent bg-white"
                >
                  <option value="lead">Lead</option>
                  <option value="qualified">Qualified</option>
                  <option value="proposal">Proposal</option>
                  <option value="won">Won</option>
                  <option value="lost">Lost</option>
                </select>
              </div>

              {/* Contact */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Contact
                </label>
                <select
                  value={form.contact_id}
                  onChange={(e) => setForm({ ...form, contact_id: e.target.value })}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent bg-white"
                >
                  <option value="">None</option>
                  {contacts.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.full_name}
                    </option>
                  ))}
                </select>
              </div>

              {/* Company */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Company
                </label>
                <select
                  value={form.company_id}
                  onChange={(e) => setForm({ ...form, company_id: e.target.value })}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent bg-white"
                >
                  <option value="">None</option>
                  {companies.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </div>

              {/* Notes */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Notes
                </label>
                <textarea
                  value={form.notes}
                  onChange={(e) => setForm({ ...form, notes: e.target.value })}
                  placeholder="Optional notes..."
                  rows={3}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent resize-none"
                />
              </div>

              {/* Actions */}
              <div className="flex gap-3 pt-1">
                <button
                  type="button"
                  onClick={() => { setModalOpen(false); setForm(defaultForm); setError(null) }}
                  className="flex-1 border border-gray-300 text-gray-700 text-sm font-medium px-4 py-2 rounded-lg hover:bg-gray-50 transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="flex-1 bg-indigo-600 hover:bg-indigo-700 disabled:bg-indigo-400 text-white text-sm font-medium px-4 py-2 rounded-lg transition-colors"
                >
                  {submitting ? "Saving..." : "Add Deal"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
