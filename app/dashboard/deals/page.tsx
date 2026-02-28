export const dynamic = "force-dynamic"

import { createClient } from '@/lib/supabase'
import Link from 'next/link'
import { Plus } from 'lucide-react'
import MoveStageButton from './MoveStageButton'

const STAGES = ['Lead', 'Qualified', 'Proposal', 'Won', 'Lost'] as const
type Stage = typeof STAGES[number]

const stageConfig: Record<Stage, { label: string; color: string; headerColor: string }> = {
  Lead: { label: 'Lead', color: 'bg-gray-50 border-gray-200', headerColor: 'text-gray-600 bg-gray-100' },
  Qualified: { label: 'Qualified', color: 'bg-blue-50/50 border-blue-100', headerColor: 'text-blue-700 bg-blue-100' },
  Proposal: { label: 'Proposal', color: 'bg-violet-50/50 border-violet-100', headerColor: 'text-violet-700 bg-violet-100' },
  Won: { label: 'Won', color: 'bg-green-50/50 border-green-100', headerColor: 'text-green-700 bg-green-100' },
  Lost: { label: 'Lost', color: 'bg-red-50/50 border-red-100', headerColor: 'text-red-700 bg-red-100' },
}

export default async function DealsPage() {
  const supabase = createClient()

  const { data: deals } = await supabase
    .from('deals')
    .select('*, contacts(first_name, last_name), companies(name)')
    .order('created_at', { ascending: false })

  const dealsByStage = STAGES.reduce((acc, stage) => {
    acc[stage] = deals?.filter(d => d.stage === stage) || []
    return acc
  }, {} as Record<Stage, typeof deals>)

  const formatCurrency = (n: number) =>
    new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 }).format(n)

  return (
    <div className="p-8">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Deals Pipeline</h1>
          <p className="text-sm text-gray-500 mt-1">{deals?.length ?? 0} total deals</p>
        </div>
        <Link
          href="/dashboard/deals/new"
          className="flex items-center gap-2 bg-indigo-600 text-white px-4 py-2.5 rounded-lg hover:bg-indigo-700 transition-colors text-sm font-medium"
        >
          <Plus size={16} />
          New Deal
        </Link>
      </div>

      {/* Kanban board */}
      <div className="flex gap-4 overflow-x-auto pb-4" style={{ minHeight: '70vh' }}>
        {STAGES.map(stage => {
          const config = stageConfig[stage]
          const stageDeals = dealsByStage[stage] || []
          const stageValue = stageDeals.reduce((s, d) => s + (d?.value || 0), 0)

          return (
            <div key={stage} className="flex-shrink-0 w-64">
              {/* Column header */}
              <div className={`flex items-center justify-between px-3 py-2 rounded-t-lg mb-2 ${config.headerColor}`}>
                <span className="text-xs font-semibold uppercase tracking-wider">{config.label}</span>
                <span className="text-xs font-medium bg-white/50 px-1.5 py-0.5 rounded">
                  {stageDeals.length}
                </span>
              </div>
              {stageValue > 0 && (
                <p className="text-xs text-gray-400 mb-2 px-1">{formatCurrency(stageValue)}</p>
              )}

              {/* Cards */}
              <div className="space-y-2 min-h-16">
                {stageDeals.map(deal => {
                  if (!deal) return null
                  const nextStage = STAGES[STAGES.indexOf(stage) + 1]
                  const prevStage = STAGES[STAGES.indexOf(stage) - 1]

                  return (
                    <div
                      key={deal.id}
                      className={`bg-white rounded-lg border ${config.color} p-3 shadow-sm hover:shadow-md transition-all`}
                    >
                      <div className="mb-2">
                        <p className="text-sm font-semibold text-gray-900 leading-tight">{deal.title}</p>
                        {deal.contacts && (
                          <p className="text-xs text-gray-500 mt-0.5">
                            {deal.contacts.first_name} {deal.contacts.last_name}
                          </p>
                        )}
                        {deal.companies && (
                          <p className="text-xs text-gray-400">{deal.companies.name}</p>
                        )}
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-sm font-bold text-gray-900 tabular-nums">
                          {formatCurrency(deal.value || 0)}
                        </span>
                      </div>
                      {deal.expected_close_date && (
                        <p className="text-xs text-gray-400 mt-1">
                          Close: {new Date(deal.expected_close_date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                        </p>
                      )}
                      <div className="flex gap-1 mt-2 pt-2 border-t border-gray-100">
                        {prevStage && (
                          <MoveStageButton dealId={deal.id} stage={prevStage} label={`← ${prevStage}`} />
                        )}
                        {nextStage && (
                          <MoveStageButton dealId={deal.id} stage={nextStage} label={`${nextStage} →`} primary />
                        )}
                      </div>
                    </div>
                  )
                })}
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}
