export const dynamic = "force-dynamic"

import { createClient } from '@/lib/supabase'
import NewDealForm from './NewDealForm'

export default async function NewDealPage({
  searchParams,
}: {
  searchParams: Promise<{ contact_id?: string }>
}) {
  const { contact_id } = await searchParams
  const supabase = createClient()

  const [{ data: contacts }, { data: companies }] = await Promise.all([
    supabase.from('contacts').select('id, first_name, last_name').order('first_name'),
    supabase.from('companies').select('id, name').order('name'),
  ])

  return (
    <div className="p-8">
      <div className="max-w-xl">
        <h1 className="text-2xl font-bold text-gray-900 mb-2">New Deal</h1>
        <p className="text-sm text-gray-500 mb-8">Add a new deal to your pipeline</p>
        <NewDealForm
          contacts={contacts || []}
          companies={companies || []}
          defaultContactId={contact_id}
        />
      </div>
    </div>
  )
}
