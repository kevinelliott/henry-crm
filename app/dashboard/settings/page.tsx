import { createServerSupabaseClient } from "@/lib/supabase-server"
import { redirect } from "next/navigation"
import SettingsClient from "./SettingsClient"

export const dynamic = "force-dynamic"

export type Profile = {
  id: string
  full_name: string | null
  plan: string | null
  api_key: string | null
  created_at: string
}

export default async function SettingsPage() {
  const supabase = await createServerSupabaseClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) redirect("/login")

  const { data: profile } = await supabase
    .from("profiles")
    .select("*")
    .eq("id", user.id)
    .single()

  return <SettingsClient user={user} profile={profile} />
}
