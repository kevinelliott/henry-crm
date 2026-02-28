export const dynamic = "force-dynamic"

import { createServerSupabaseClient } from "@/lib/supabase-server"
import { Users, TrendingUp, DollarSign, Trophy } from "lucide-react"

interface Deal {
  id: string
  title: string
  value: number
  stage: string
  created_at: string
  contacts?: { full_name: string } | null
}

function formatCurrency(value: number) {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  }).format(value)
}

function formatDate(dateStr: string) {
  return new Date(dateStr).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  })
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

export default async function DashboardPage() {
  const supabase = await createServerSupabaseClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  const userId = user?.id

  // Fetch contact count
  const { count: contactCount } = await supabase
    .from("contacts")
    .select("*", { count: "exact", head: true })
    .eq("user_id", userId)

  // Fetch open deals (not won or lost)
  const { data: openDeals } = await supabase
    .from("deals")
    .select("id, value")
    .eq("user_id", userId)
    .not("stage", "in", '("won","lost")')

  const openDealCount = openDeals?.length ?? 0
  const pipelineValue = openDeals?.reduce((sum, d) => sum + (d.value ?? 0), 0) ?? 0

  // Fetch won deal count
  const { count: wonDealCount } = await supabase
    .from("deals")
    .select("*", { count: "exact", head: true })
    .eq("user_id", userId)
    .eq("stage", "won")

  // Fetch recent 5 deals
  const { data: recentDeals } = await supabase
    .from("deals")
    .select("id, title, value, stage, created_at, contacts(full_name)")
    .eq("user_id", userId)
    .order("created_at", { ascending: false })
    .limit(5)

  const stats = [
    {
      label: "Total Contacts",
      value: contactCount ?? 0,
      icon: Users,
      color: "text-indigo-600",
      bg: "bg-indigo-50",
    },
    {
      label: "Open Deals",
      value: openDealCount,
      icon: TrendingUp,
      color: "text-blue-600",
      bg: "bg-blue-50",
    },
    {
      label: "Pipeline Value",
      value: formatCurrency(pipelineValue),
      icon: DollarSign,
      color: "text-emerald-600",
      bg: "bg-emerald-50",
    },
    {
      label: "Deals Won",
      value: wonDealCount ?? 0,
      icon: Trophy,
      color: "text-amber-600",
      bg: "bg-amber-50",
    },
  ]

  return (
    <div className="space-y-8">
      {/* Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {stats.map(({ label, value, icon: Icon, color, bg }) => (
          <div
            key={label}
            className="bg-white rounded-xl border border-gray-200 p-6 flex items-start gap-4 shadow-sm"
          >
            <div className={`${bg} p-3 rounded-lg`}>
              <Icon className={`h-6 w-6 ${color}`} />
            </div>
            <div>
              <p className="text-sm text-gray-500">{label}</p>
              <p className="text-2xl font-bold text-gray-900 mt-0.5">{value}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Recent Deals */}
      <div className="bg-white rounded-xl border border-gray-200 shadow-sm">
        <div className="px-6 py-4 border-b border-gray-200">
          <h2 className="text-base font-semibold text-gray-900">Recent Deals</h2>
        </div>
        {recentDeals && recentDeals.length > 0 ? (
          <div className="divide-y divide-gray-100">
            {(recentDeals as Deal[]).map((deal) => (
              <div
                key={deal.id}
                className="px-6 py-4 flex items-center justify-between hover:bg-gray-50 transition-colors"
              >
                <div className="min-w-0">
                  <p className="text-sm font-medium text-gray-900 truncate">
                    {deal.title}
                  </p>
                  <p className="text-xs text-gray-500 mt-0.5">
                    {deal.contacts?.full_name ?? "No contact"} &middot;{" "}
                    {formatDate(deal.created_at)}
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
          <div className="px-6 py-12 text-center text-gray-400 text-sm">
            No deals yet. Start by adding your first deal.
          </div>
        )}
      </div>
    </div>
  )
}
