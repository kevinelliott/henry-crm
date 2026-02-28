export const dynamic = "force-dynamic"

import { createClient } from '@/lib/supabase'
import { Globe, Building2 } from 'lucide-react'
import AddCompanyModal from './AddCompanyModal'

export default async function CompaniesPage() {
  const supabase = createClient()

  const { data: companies } = await supabase
    .from('companies')
    .select('*, contacts(count)')
    .order('name')

  return (
    <div className="p-8">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Companies</h1>
          <p className="text-sm text-gray-500 mt-1">{companies?.length ?? 0} companies</p>
        </div>
        <AddCompanyModal />
      </div>

      {!companies?.length ? (
        <div className="bg-white rounded-xl border border-gray-100 py-20 text-center">
          <div className="w-12 h-12 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <Building2 size={22} className="text-gray-400" />
          </div>
          <h3 className="text-gray-900 font-medium mb-1">No companies yet</h3>
          <p className="text-gray-400 text-sm">Add your first company to get started</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {companies.map(company => (
            <div key={company.id} className="bg-white rounded-xl border border-gray-100 p-5 hover:border-gray-200 hover:shadow-sm transition-all">
              <div className="flex items-start gap-3 mb-3">
                <div className="w-10 h-10 rounded-lg bg-indigo-50 flex items-center justify-center shrink-0">
                  <Building2 size={18} className="text-indigo-600" />
                </div>
                <div className="flex-1 min-w-0">
                  <h3 className="font-semibold text-gray-900 truncate">{company.name}</h3>
                  {company.industry && (
                    <p className="text-xs text-gray-500 mt-0.5">{company.industry}</p>
                  )}
                </div>
              </div>

              <div className="space-y-1.5">
                {company.website && (
                  <a
                    href={company.website.startsWith('http') ? company.website : `https://${company.website}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-2 text-xs text-gray-500 hover:text-indigo-600 transition-colors"
                  >
                    <Globe size={12} />
                    {company.website}
                  </a>
                )}
                {company.city && (
                  <p className="text-xs text-gray-500">
                    {company.city}{company.country ? `, ${company.country}` : ''}
                  </p>
                )}
              </div>

              <div className="mt-3 pt-3 border-t border-gray-100">
                <span className="text-xs text-gray-400">
                  {Array.isArray(company.contacts) ? company.contacts.length : 0} contacts
                </span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
