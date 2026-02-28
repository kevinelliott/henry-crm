import Link from 'next/link'
import { CheckCircle, ArrowRight, Users, Building2, TrendingUp, Star } from 'lucide-react'

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-white">
      {/* Nav */}
      <nav className="fixed top-0 left-0 right-0 z-50 bg-white/80 backdrop-blur-md border-b border-gray-100">
        <div className="max-w-6xl mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-indigo-600 flex items-center justify-center">
              <span className="text-white font-bold text-sm">H</span>
            </div>
            <span className="font-semibold text-gray-900 text-lg">Henry CRM</span>
          </div>
          <div className="hidden md:flex items-center gap-8 text-sm text-gray-600">
            <a href="#features" className="hover:text-gray-900 transition-colors">Features</a>
            <a href="#pricing" className="hover:text-gray-900 transition-colors">Pricing</a>
          </div>
          <div className="flex items-center gap-3">
            <Link href="/login" className="text-sm text-gray-600 hover:text-gray-900 transition-colors px-4 py-2">
              Sign in
            </Link>
            <Link href="/signup" className="text-sm bg-indigo-600 text-white px-4 py-2 rounded-lg hover:bg-indigo-700 transition-colors font-medium">
              Get started free
            </Link>
          </div>
        </div>
      </nav>

      {/* Hero */}
      <section className="pt-32 pb-20 px-6">
        <div className="max-w-6xl mx-auto">
          <div className="text-center max-w-3xl mx-auto">
            <div className="inline-flex items-center gap-2 bg-indigo-50 text-indigo-700 px-4 py-1.5 rounded-full text-sm font-medium mb-8">
              <Star size={14} className="fill-current" />
              Your CRM, not your accountant&apos;s
            </div>
            <h1 className="text-5xl md:text-6xl font-bold tracking-tight text-gray-900 mb-6 leading-tight">
              Your CRM,{' '}
              <span className="bg-gradient-to-r from-indigo-600 to-violet-600 bg-clip-text text-transparent">
                not your accountant&apos;s
              </span>
            </h1>
            <p className="text-xl text-gray-500 mb-10 leading-relaxed">
              Manage contacts, track companies, and close deals with a visual kanban pipeline.
              Built for sales teams that move fast.
            </p>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
              <Link href="/signup" className="w-full sm:w-auto flex items-center justify-center gap-2 bg-indigo-600 text-white px-8 py-3.5 rounded-xl hover:bg-indigo-700 transition-all font-semibold text-lg shadow-lg shadow-indigo-200">
                Start for free
                <ArrowRight size={20} />
              </Link>
              <Link href="/login" className="w-full sm:w-auto flex items-center justify-center gap-2 border border-gray-200 text-gray-700 px-8 py-3.5 rounded-xl hover:border-gray-300 hover:bg-gray-50 transition-all font-medium text-lg">
                Sign in
              </Link>
            </div>
          </div>

          {/* Kanban mockup */}
          <div className="mt-20 max-w-4xl mx-auto">
            <div className="bg-white rounded-2xl shadow-2xl shadow-gray-200 border border-gray-100 overflow-hidden">
              <div className="bg-gray-50 border-b border-gray-100 px-6 py-3 flex items-center gap-2">
                <div className="w-3 h-3 rounded-full bg-red-400"></div>
                <div className="w-3 h-3 rounded-full bg-yellow-400"></div>
                <div className="w-3 h-3 rounded-full bg-green-400"></div>
                <div className="flex-1 mx-4 bg-white rounded-md px-3 py-1 text-xs text-gray-400 border border-gray-200">
                  henry-crm.vercel.app/dashboard/deals
                </div>
              </div>
              <div className="p-6">
                <div className="grid grid-cols-5 gap-3">
                  {[
                    { stage: 'Lead', count: 3, deals: ['Acme Corp', 'TechFlow Inc'] },
                    { stage: 'Qualified', count: 2, deals: ['Bright Ideas LLC'] },
                    { stage: 'Proposal', count: 2, deals: ['Nexus Systems', 'CloudBase'] },
                    { stage: 'Won', count: 4, deals: ['DataSync Co'] },
                    { stage: 'Lost', count: 1, deals: ['OldTech Inc'] },
                  ].map((col) => (
                    <div key={col.stage} className="space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-semibold text-gray-600">{col.stage}</span>
                        <span className="text-xs text-gray-400 bg-gray-100 px-1.5 py-0.5 rounded">{col.count}</span>
                      </div>
                      {col.deals.map(d => (
                        <div key={d} className="bg-gray-50 rounded-lg p-2.5 border border-gray-100 shadow-sm">
                          <div className="text-xs font-medium text-gray-800">{d}</div>
                          <div className="text-xs text-gray-500 mt-1">$12,000</div>
                        </div>
                      ))}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features */}
      <section id="features" className="py-24 px-6 bg-gray-50">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
              Everything to close more deals
            </h2>
            <p className="text-lg text-gray-500 max-w-xl mx-auto">
              A complete CRM that grows with your sales process.
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            {[
              {
                icon: <Users className="text-indigo-600" size={24} />,
                title: 'Contacts',
                desc: 'Manage all your contacts in one place. Search, filter, add notes, and track every interaction.',
                bg: 'bg-indigo-50',
              },
              {
                icon: <Building2 className="text-violet-600" size={24} />,
                title: 'Companies',
                desc: 'Organize contacts by company. See all deals and contacts tied to each account at a glance.',
                bg: 'bg-violet-50',
              },
              {
                icon: <TrendingUp className="text-green-600" size={24} />,
                title: 'Deals Pipeline',
                desc: 'Visual kanban board with 5 stages: Lead, Qualified, Proposal, Won, Lost. Move deals with one click.',
                bg: 'bg-green-50',
              },
            ].map((f) => (
              <div key={f.title} className="bg-white rounded-2xl p-8 border border-gray-100 hover:shadow-lg transition-all">
                <div className={`w-12 h-12 ${f.bg} rounded-xl flex items-center justify-center mb-6`}>
                  {f.icon}
                </div>
                <h3 className="text-xl font-semibold text-gray-900 mb-3">{f.title}</h3>
                <p className="text-gray-500 leading-relaxed">{f.desc}</p>
              </div>
            ))}
          </div>

          <div className="mt-16 grid md:grid-cols-2 gap-4">
            {[
              'Contact management with search & notes',
              'Company accounts with linked contacts',
              'Visual kanban pipeline (5 stages)',
              'Deal tracking with value & close date',
              'Dashboard with pipeline metrics',
              'REST API with Bearer token auth',
              'MCP tool integration (4 tools)',
              'Stripe billing (Free / Pro / Growth)',
              'Row-level security via Supabase',
              'Email auth with magic links',
            ].map((feat) => (
              <div key={feat} className="flex items-center gap-3 bg-white rounded-xl p-4 border border-gray-100">
                <CheckCircle size={18} className="text-indigo-600 shrink-0" />
                <span className="text-gray-700">{feat}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Pricing */}
      <section id="pricing" className="py-24 px-6">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">Simple, transparent pricing</h2>
            <p className="text-lg text-gray-500">Start free, scale when you need to.</p>
          </div>

          <div className="grid md:grid-cols-3 gap-8 max-w-5xl mx-auto">
            {[
              {
                name: 'Free',
                price: '$0',
                desc: 'Perfect to get started',
                features: ['100 contacts', '10 deals', '5 companies', 'Basic pipeline', 'Email support'],
                cta: 'Start free',
                href: '/signup',
                highlight: false,
              },
              {
                name: 'Pro',
                price: '$9',
                desc: 'For growing sales teams',
                features: ['Unlimited contacts', 'Unlimited deals', 'Unlimited companies', 'Full pipeline', 'API access', 'Priority support'],
                cta: 'Start Pro trial',
                href: '/signup',
                highlight: true,
              },
              {
                name: 'Growth',
                price: '$29',
                desc: 'For scaling organizations',
                features: ['Everything in Pro', 'MCP integrations', 'Team members', 'Advanced analytics', 'Custom fields', 'Dedicated support'],
                cta: 'Start Growth trial',
                href: '/signup',
                highlight: false,
              },
            ].map((plan) => (
              <div key={plan.name} className={`rounded-2xl p-8 border ${plan.highlight ? 'bg-gray-900 border-gray-800 text-white' : 'bg-white border-gray-100'}`}>
                {plan.highlight && <div className="text-xs font-medium text-indigo-400 mb-4 uppercase tracking-wider">Most Popular</div>}
                <div className={`text-sm font-medium mb-2 ${plan.highlight ? 'text-gray-400' : 'text-gray-500'}`}>{plan.name}</div>
                <div className="flex items-baseline gap-1 mb-2">
                  <span className="text-4xl font-bold">{plan.price}</span>
                  <span className={plan.highlight ? 'text-gray-400' : 'text-gray-500'}>/month</span>
                </div>
                <p className={`text-sm mb-6 ${plan.highlight ? 'text-gray-400' : 'text-gray-500'}`}>{plan.desc}</p>
                <ul className="space-y-3 mb-8">
                  {plan.features.map((f) => (
                    <li key={f} className="flex items-center gap-3">
                      <CheckCircle size={16} className={plan.highlight ? 'text-indigo-400' : 'text-indigo-600'} />
                      <span className={`text-sm ${plan.highlight ? 'text-gray-300' : 'text-gray-700'}`}>{f}</span>
                    </li>
                  ))}
                </ul>
                <Link
                  href={plan.href}
                  className={`block w-full text-center py-3 rounded-xl font-semibold transition-colors ${
                    plan.highlight
                      ? 'bg-indigo-600 text-white hover:bg-indigo-500'
                      : 'border border-gray-200 text-gray-700 hover:bg-gray-50'
                  }`}
                >
                  {plan.cta}
                </Link>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-24 px-6 bg-gray-900">
        <div className="max-w-3xl mx-auto text-center">
          <h2 className="text-3xl md:text-4xl font-bold text-white mb-4">
            Ready to close more deals?
          </h2>
          <p className="text-gray-400 text-lg mb-8">
            Join growing sales teams who use Henry CRM.
          </p>
          <Link href="/signup" className="inline-flex items-center gap-2 bg-indigo-600 text-white px-8 py-4 rounded-xl hover:bg-indigo-500 transition-all font-semibold text-lg">
            Get started free
            <ArrowRight size={20} />
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-gray-100 py-8 px-6">
        <div className="max-w-6xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <div className="w-6 h-6 rounded-md bg-indigo-600 flex items-center justify-center">
              <span className="text-white font-bold text-xs">H</span>
            </div>
            <span className="font-semibold text-gray-900">Henry CRM</span>
          </div>
          <p className="text-sm text-gray-400">© 2026 Henry CRM. Your CRM, not your accountant&apos;s.</p>
        </div>
      </footer>
    </div>
  )
}
