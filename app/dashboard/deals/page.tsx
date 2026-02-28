import { createServerSupabaseClient } from "@/lib/supabase-server"
import { redirect } from "next/navigation"
import DealsClient from "./DealsClient"

export const dynamic = "force-dynamic"

export default async function DealsPage() {
  const supabase = await createServerSupabaseClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect("/login")

  const { data: deals } = await supabase
    .from("deals")
    .select("*, contacts(full_name), companies(name)")
    .eq("user_id", user.id)
    .order("created_at", { ascending: false })

  const { data: contacts } = await supabase
    .from("contacts")
    .select("id, full_name")
    .eq("user_id", user.id)

  const { data: companies } = await supabase
    .from("companies")
    .select("id, name")
    .eq("user_id", user.id)

  return <DealsClient deals={deals || []} contacts={contacts || []} companies={companies || []} userId={user.id} />
}
