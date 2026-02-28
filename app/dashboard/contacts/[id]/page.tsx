export const dynamic = "force-dynamic"

import { createClient } from '@/lib/supabase'
import { notFound } from 'next/navigation'
import Link from 'next/link'
import { ArrowLeft, Mail, Phone, Building2, Briefcase } from 'lucide-react'
import AddNoteForm from './AddNoteForm'

export default async function ContactDetailPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params
  const supabase = createClient()

  const [{ data: contact }, { data: notes }, { data: deals }] = await Promise.all([
    supabase
      .from('contacts')
      .select('*, companies(id, name)')
      .eq('id', id)
      .single(),
    supabase
      .from('contact_notes')
      .select('*')
      .eq('contact_id', id)
      .order('created_at', { ascending: false }),
    supabase
      .from('deals')
      .select('*')
      .eq('contact_id', id)
      .order('created_at', { ascending: false }),
  ])

  if (!contact) notFound()

  const stageColors: Record<string, string> = {
    Lead: 'bg-gray-100 text-gray-700',
    Qualified: 'bg-blue-50 text-blue-700',
    Proposal: 'bg-violet-50 text-violet-700',
    Won: 'bg-green-50 text-green-700',
    Lost: 'bg-red-50 text-red-700',
  }

  return (
    <div className="p-8">
      <Link href="/dashboard/contacts" className="flex items-center gap-2 text-sm text-gray-500 hover:text-gray-700 mb-6 w-fit">
        <ArrowLeft size={16} />
        Back to contacts
      </Link>

      <div className="grid grid-cols-3 gap-6">
        {/* Contact info */}
        <div className="col-span-1 space-y-5">
          <div className="bg-white rounded-xl border border-gray-100 p-6">
            <div className="flex items-center gap-4 mb-5">
              <div className="w-14 h-14 rounded-full bg-indigo-100 flex items-center justify-center shrink-0">
                <span className="text-indigo-600 font-bold text-xl">
                  {contact.first_name?.[0]}{contact.last_name?.[0]}
                </span>
              </div>
              <div>
                <h1 className="text-xl font-bold text-gray-900">
                  {contact.first_name} {contact.last_name}
                </h1>
                {contact.title && (
                  <p className="text-sm text-gray-500">{contact.title}</p>
                )}
              </div>
            </div>

            <div className="space-y-3">
              {contact.email && (
                <a href={`mailto:${contact.email}`} className="flex items-center gap-2.5 text-sm text-gray-600 hover:text-indigo-600">
                  <Mail size={15} className="text-gray-400" />
                  {contact.email}
                </a>
              )}
              {contact.phone && (
                <div className="flex items-center gap-2.5 text-sm text-gray-600">
                  <Phone size={15} className="text-gray-400" />
                  {contact.phone}
                </div>
              )}
              {contact.companies && (
                <Link href={`/dashboard/companies`} className="flex items-center gap-2.5 text-sm text-gray-600 hover:text-indigo-600">
                  <Building2 size={15} className="text-gray-400" />
                  {contact.companies.name}
                </Link>
              )}
              {contact.title && (
                <div className="flex items-center gap-2.5 text-sm text-gray-600">
                  <Briefcase size={15} className="text-gray-400" />
                  {contact.title}
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Notes + Deals */}
        <div className="col-span-2 space-y-5">
          {/* Notes */}
          <div className="bg-white rounded-xl border border-gray-100 p-6">
            <h2 className="text-sm font-semibold text-gray-700 mb-4">Notes</h2>
            <AddNoteForm contactId={id} />
            <div className="mt-4 space-y-3">
              {notes?.length ? notes.map(note => (
                <div key={note.id} className="bg-gray-50 rounded-lg p-3">
                  <p className="text-sm text-gray-700">{note.content}</p>
                  <p className="text-xs text-gray-400 mt-1.5">
                    {new Date(note.created_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric', hour: '2-digit', minute: '2-digit' })}
                  </p>
                </div>
              )) : (
                <p className="text-sm text-gray-400 py-4 text-center">No notes yet. Add one above.</p>
              )}
            </div>
          </div>

          {/* Deals */}
          <div className="bg-white rounded-xl border border-gray-100 p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-sm font-semibold text-gray-700">Deals</h2>
              <Link
                href={`/dashboard/deals/new?contact_id=${id}`}
                className="text-xs text-indigo-600 hover:text-indigo-700 font-medium"
              >
                + New deal
              </Link>
            </div>
            {deals?.length ? (
              <div className="space-y-2">
                {deals.map(deal => (
                  <div key={deal.id} className="flex items-center justify-between p-3 rounded-lg border border-gray-100 hover:border-gray-200 transition-colors">
                    <div>
                      <p className="text-sm font-medium text-gray-900">{deal.title}</p>
                      {deal.expected_close_date && (
                        <p className="text-xs text-gray-400 mt-0.5">
                          Close: {new Date(deal.expected_close_date).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                        </p>
                      )}
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="text-sm font-semibold text-gray-900 tabular-nums">
                        {new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 }).format(deal.value || 0)}
                      </span>
                      <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${stageColors[deal.stage] || 'bg-gray-100 text-gray-700'}`}>
                        {deal.stage}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-sm text-gray-400 py-4 text-center">No deals linked to this contact.</p>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
