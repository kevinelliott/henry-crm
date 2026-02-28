import { createServerSupabaseClient } from "@/lib/supabase-server"
import { redirect } from "next/navigation"
import CompaniesClient from "./CompaniesClient"

export const dynamic = "force-dynamic"

export type Company = {
  id: string
  user_id: string
  name: string
  domain: string | null
  industry: string | null
  notes: string | null
  created_at: string
  contacts: { count: number }[]
}

export default async function CompaniesPage() {
  const supabase = await createServerSupabaseClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) redirect("/login")

  const { data: companies } = await supabase
    .from("companies")
    .select("*, contacts(count)")
    .eq("user_id", user.id)
    .order("created_at", { ascending: false })

  return <CompaniesClient companies={companies || []} userId={user.id} />
}
