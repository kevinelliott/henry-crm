import { NextRequest, NextResponse } from "next/server"
import { createServerSupabaseClient } from "@/lib/supabase-server"

async function getAuthUser(request: NextRequest, supabase: any) {
  // First try Bearer token
  const authHeader = request.headers.get("authorization")
  if (authHeader?.startsWith("Bearer ")) {
    const apiKey = authHeader.slice(7)
    const { data: profile } = await supabase
      .from("profiles")
      .select("id")
      .eq("api_key", apiKey)
      .single()
    if (profile) return profile.id
  }
  // Fall back to session
  const { data: { user } } = await supabase.auth.getUser()
  return user?.id || null
}

export async function GET(request: NextRequest) {
  const supabase = await createServerSupabaseClient()
  const userId = await getAuthUser(request, supabase)
  if (!userId) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })

  const { searchParams } = new URL(request.url)
  const search = searchParams.get("search")

  let query = supabase.from("contacts").select("*, companies(name)").eq("user_id", userId).order("created_at", { ascending: false })
  if (search) query = query.ilike("full_name", `%${search}%`)

  const { data, error } = await query
  if (error) return NextResponse.json({ error: error.message }, { status: 500 })
  return NextResponse.json({ data })
}

export async function POST(request: NextRequest) {
  const supabase = await createServerSupabaseClient()
  const userId = await getAuthUser(request, supabase)
  if (!userId) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })

  const body = await request.json()
  const { full_name, email, phone, company_id, tags, status, notes } = body
  if (!full_name) return NextResponse.json({ error: "full_name is required" }, { status: 400 })

  const { data, error } = await supabase.from("contacts").insert({ user_id: userId, full_name, email, phone, company_id, tags, status: status || "active", notes }).select().single()
  if (error) return NextResponse.json({ error: error.message }, { status: 500 })
  return NextResponse.json({ data }, { status: 201 })
}
