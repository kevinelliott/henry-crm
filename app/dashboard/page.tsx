export const dynamic = "force-dynamic"

import { createClient } from '@/lib/supabase'
import Link from 'next/link'
import { Users, Building2, TrendingUp, DollarSign, Plus } from 'lucide-react'

export default async function DashboardPage() {
  const supabase = createClient()

  const [{ count: contactsCount }, { count: companiesCount }, { data: deals }] = await Promise.all([
    supabase.from('contacts').select('*', { count: 'exact', head: true }),
    supabase.from('companies').select('*', { count: 'exact', head: true }),
    supabase.from('deals').select('value, stage'),
  ])

  const openDeals = deals?.filter(d => !['Won', 'Lost'].includes(d.stage)) || []
  const wonDeals = deals?.filter(d => d.stage === 'Won') || []
  const pipelineValue = openDeals.reduce((sum, d) => sum + (d.value || 0), 0)
  const wonValue = wonDeals.reduce((sum, d) => sum + (d.value || 0), 0)

  const formatCurrency = (n: number) =>
    new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 }).format(n)

  const stats = [
    {
      label: 'Total Contacts',
      value: String(contactsCount ?? 0),
      icon: Users,
      iconBg: 'bg-indigo-50',
      iconColor: 'text-indigo-600',
      href: '/dashboard/contacts',
    },
    {
      label: 'Companies',
      value: String(companiesCount ?? 0),
      icon: Building2,
      iconBg: 'bg-violet-50',
      iconColor: 'text-violet-600',
      href: '/dashboard/companies',
    },
    {
      label: 'Open Deals',
      value: String(openDeals.length),
      icon: TrendingUp,
      iconBg: 'bg-blue-50',
      iconColor: 'text-blue-600',
      href: '/dashboard/deals',
    },
    {
      label: 'Pipeline Value',
      value: formatCurrency(pipelineValue),
      icon: DollarSign,
      iconBg: 'bg-green-50',
      iconColor: 'text-green-600',
      href: '/dashboard/deals',
    },
  ]

  return (
    <div className="p-8">
      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Dashboard</h1>
          <p className="text-sm text-gray-500 mt-1">Your CRM overview</p>
        </div>
        <Link
          href="/dashboard/deals/new"
          className="flex items-center gap-2 bg-indigo-600 text-white px-4 py-2.5 rounded-lg hover:bg-indigo-700 transition-colors text-sm font-medium"
        >
          <Plus size={16} />
          New Deal
        </Link>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-4 gap-5 mb-8">
        {stats.map((card) => {
          const Icon = card.icon
          return (
            <Link key={card.label} href={card.href} className="bg-white rounded-xl p-6 border border-gray-100 hover:border-gray-200 hover:shadow-sm transition-all">
              <div className="flex items-center justify-between mb-4">
                <div className={`w-10 h-10 ${card.iconBg} rounded-lg flex items-center justify-center`}>
                  <Icon size={20} className={card.iconColor} />
                </div>
              </div>
              <div className="text-2xl font-bold text-gray-900 tabular-nums mb-1">{card.value}</div>
              <div className="text-sm font-medium text-gray-600">{card.label}</div>
            </Link>
          )
        })}
      </div>

      {/* Pipeline summary */}
      <div className="grid grid-cols-2 gap-5 mb-8">
        <div className="bg-white rounded-xl border border-gray-100 p-6">
          <h2 className="text-sm font-semibold text-gray-700 mb-4">Deals by Stage</h2>
          <div className="space-y-3">
            {['Lead', 'Qualified', 'Proposal', 'Won', 'Lost'].map(stage => {
              const count = deals?.filter(d => d.stage === stage).length || 0
              const value = deals?.filter(d => d.stage === stage).reduce((s, d) => s + (d.value || 0), 0) || 0
              const colors: Record<string, string> = {
                Lead: 'bg-gray-200',
                Qualified: 'bg-blue-400',
                Proposal: 'bg-violet-400',
                Won: 'bg-green-500',
                Lost: 'bg-red-400',
              }
              return (
                <div key={stage} className="flex items-center gap-3">
                  <div className={`w-2.5 h-2.5 rounded-full ${colors[stage]}`} />
                  <span className="text-sm text-gray-700 w-24">{stage}</span>
                  <span className="text-sm font-medium text-gray-900 tabular-nums">{count}</span>
                  <span className="text-xs text-gray-400 ml-auto tabular-nums">{formatCurrency(value)}</span>
                </div>
              )
            })}
          </div>
        </div>

        <div className="bg-white rounded-xl border border-gray-100 p-6">
          <h2 className="text-sm font-semibold text-gray-700 mb-4">Summary</h2>
          <div className="space-y-4">
            <div>
              <div className="text-xs text-gray-500 mb-1">Total pipeline value</div>
              <div className="text-2xl font-bold text-gray-900 tabular-nums">{formatCurrency(pipelineValue)}</div>
            </div>
            <div>
              <div className="text-xs text-gray-500 mb-1">Won this period</div>
              <div className="text-xl font-bold text-green-600 tabular-nums">{formatCurrency(wonValue)}</div>
            </div>
            <div className="pt-3 border-t border-gray-100 flex gap-4">
              <Link href="/dashboard/contacts/new" className="text-sm text-indigo-600 hover:text-indigo-700 font-medium">
                + Add contact
              </Link>
              <Link href="/dashboard/companies" className="text-sm text-indigo-600 hover:text-indigo-700 font-medium">
                View companies →
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
