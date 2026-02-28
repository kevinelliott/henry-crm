export const dynamic = "force-dynamic"

import { createServerSupabaseClient } from "@/lib/supabase-server"
import ContactsClient from "./ContactsClient"

export interface Contact {
  id: string
  full_name: string
  email: string
  phone: string | null
  status: string
  notes: string | null
  companies: { id: string; name: string } | null
}

export interface Company {
  id: string
  name: string
}

export default async function ContactsPage() {
  const supabase = await createServerSupabaseClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  const [{ data: contacts }, { data: companies }] = await Promise.all([
    supabase
      .from("contacts")
      .select("id, full_name, email, phone, status, notes, companies(id, name)")
      .eq("user_id", user?.id)
      .order("full_name", { ascending: true }),
    supabase
      .from("companies")
      .select("id, name")
      .eq("user_id", user?.id)
      .order("name", { ascending: true }),
  ])

  return (
    <ContactsClient
      contacts={(contacts as Contact[]) ?? []}
      companies={(companies as Company[]) ?? []}
    />
  )
}
