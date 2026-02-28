import { createServerSupabaseClient } from "@/lib/supabase-server"
import { redirect } from "next/navigation"
import NavSidebar from "./NavSidebar"

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const supabase = await createServerSupabaseClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) redirect("/login")

  return (
    <div className="flex h-screen bg-gray-50">
      <NavSidebar userEmail={user.email || ""} />
      <main className="flex-1 overflow-auto pt-20 px-8 pb-8">{children}</main>
    </div>
  )
}
