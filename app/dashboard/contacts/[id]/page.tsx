export const dynamic = "force-dynamic"

import { createServerSupabaseClient } from "@/lib/supabase-server"
import { notFound } from "next/navigation"
import { Mail, Phone, Building2, Tag } from "lucide-react"
import ContactNotes from "./ContactNotes"

interface Deal {
  id: string
  title: string
  value: number
  stage: string
  created_at: string
}

function formatCurrency(value: number) {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  }).format(value)
}

function stageBadgeClass(stage: string) {
  const map: Record<string, string> = {
    lead: "bg-gray-100 text-gray-700",
    qualified: "bg-blue-100 text-blue-700",
    proposal: "bg-yellow-100 text-yellow-700",
    negotiation: "bg-orange-100 text-orange-700",
    won: "bg-green-100 text-green-700",
    lost: "bg-red-100 text-red-700",
  }
  return map[stage] ?? "bg-gray-100 text-gray-700"
}

export default async function ContactDetailPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params
  const supabase = await createServerSupabaseClient()

  const { data: contact } = await supabase
    .from("contacts")
    .select(
      "id, full_name, email, phone, status, notes, tags, companies(id, name)"
    )
    .eq("id", id)
    .single()

  if (!contact) notFound()

  const { data: deals } = await supabase
    .from("deals")
    .select("id, title, value, stage, created_at")
    .eq("contact_id", id)
    .order("created_at", { ascending: false })

  const company = contact.companies as { id: string; name: string } | null
  const tags: string[] = Array.isArray(contact.tags) ? contact.tags : []

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Contact Info Card */}
      <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-6">
        <div className="flex items-start gap-5">
          {/* Avatar */}
          <div className="h-16 w-16 rounded-full bg-indigo-100 flex items-center justify-center flex-shrink-0">
            <span className="text-2xl font-bold text-indigo-600">
              {contact.full_name.charAt(0).toUpperCase()}
            </span>
          </div>

          {/* Info */}
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-3 flex-wrap">
              <h2 className="text-2xl font-bold text-gray-900">
                {contact.full_name}
              </h2>
              <span
                className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium capitalize ${
                  contact.status === "active"
                    ? "bg-green-100 text-green-700"
                    : contact.status === "customer"
                      ? "bg-indigo-100 text-indigo-700"
                      : contact.status === "lead"
                        ? "bg-yellow-100 text-yellow-700"
                        : "bg-gray-100 text-gray-600"
                }`}
              >
                {contact.status}
              </span>
            </div>

            <div className="mt-3 grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div className="flex items-center gap-2 text-sm text-gray-600">
                <Mail className="h-4 w-4 text-gray-400 flex-shrink-0" />
                <a
                  href={`mailto:${contact.email}`}
                  className="hover:text-indigo-600 truncate"
                >
                  {contact.email}
                </a>
              </div>
              <div className="flex items-center gap-2 text-sm text-gray-600">
                <Phone className="h-4 w-4 text-gray-400 flex-shrink-0" />
                <span>{contact.phone ?? "No phone"}</span>
              </div>
              <div className="flex items-center gap-2 text-sm text-gray-600">
                <Building2 className="h-4 w-4 text-gray-400 flex-shrink-0" />
                <span>{company?.name ?? "No company"}</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Tags */}
      {tags.length > 0 && (
        <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-6">
          <div className="flex items-center gap-2 mb-3">
            <Tag className="h-5 w-5 text-indigo-600" />
            <h3 className="text-base font-semibold text-gray-900">Tags</h3>
          </div>
          <div className="flex flex-wrap gap-2">
            {tags.map((tag, i) => (
              <span
                key={i}
                className="inline-flex items-center px-3 py-1 rounded-full text-sm bg-indigo-50 text-indigo-700 border border-indigo-200"
              >
                {tag}
              </span>
            ))}
          </div>
        </div>
      )}

      {/* Notes — client component for editable textarea */}
      <ContactNotes
        contactId={contact.id}
        initialNotes={contact.notes ?? ""}
      />

      {/* Linked Deals */}
      <div className="bg-white rounded-xl border border-gray-200 shadow-sm">
        <div className="px-6 py-4 border-b border-gray-200">
          <h3 className="text-base font-semibold text-gray-900">
            Linked Deals
          </h3>
        </div>
        {deals && deals.length > 0 ? (
          <div className="divide-y divide-gray-100">
            {(deals as Deal[]).map((deal) => (
              <div
                key={deal.id}
                className="px-6 py-4 flex items-center justify-between hover:bg-gray-50 transition-colors"
              >
                <div>
                  <p className="text-sm font-medium text-gray-900">
                    {deal.title}
                  </p>
                  <p className="text-xs text-gray-500 mt-0.5">
                    {new Date(deal.created_at).toLocaleDateString("en-US", {
                      month: "short",
                      day: "numeric",
                      year: "numeric",
                    })}
                  </p>
                </div>
                <div className="flex items-center gap-4 ml-4 flex-shrink-0">
                  <span
                    className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium capitalize ${stageBadgeClass(deal.stage)}`}
                  >
                    {deal.stage}
                  </span>
                  <span className="text-sm font-semibold text-gray-900">
                    {formatCurrency(deal.value ?? 0)}
                  </span>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="px-6 py-10 text-center text-gray-400 text-sm">
            No deals linked to this contact.
          </div>
        )}
      </div>
    </div>
  )
}
