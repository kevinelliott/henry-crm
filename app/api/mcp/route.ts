import { NextRequest, NextResponse } from "next/server"
import { createServerSupabaseClient } from "@/lib/supabase-server"

const TOOLS = [
  {
    name: "list_contacts",
    description: "List all contacts in the CRM",
    inputSchema: {
      type: "object",
      properties: {
        search: { type: "string", description: "Optional search query" }
      }
    }
  },
  {
    name: "create_contact",
    description: "Create a new contact",
    inputSchema: {
      type: "object",
      properties: {
        full_name: { type: "string", description: "Full name (required)" },
        email: { type: "string" },
        phone: { type: "string" },
        notes: { type: "string" }
      },
      required: ["full_name"]
    }
  },
  {
    name: "list_deals",
    description: "List all deals in the pipeline",
    inputSchema: {
      type: "object",
      properties: {
        stage: { type: "string", enum: ["lead", "qualified", "proposal", "won", "lost"] }
      }
    }
  },
  {
    name: "create_deal",
    description: "Create a new deal",
    inputSchema: {
      type: "object",
      properties: {
        title: { type: "string", description: "Deal title (required)" },
        value: { type: "number" },
        stage: { type: "string", enum: ["lead", "qualified", "proposal", "won", "lost"] }
      },
      required: ["title"]
    }
  }
]

async function getUserIdFromApiKey(supabase: any, apiKey: string): Promise<string | null> {
  const { data } = await supabase.from("profiles").select("id").eq("api_key", apiKey).single()
  return data?.id || null
}

export async function GET(request: NextRequest) {
  return NextResponse.json({ tools: TOOLS })
}

export async function POST(request: NextRequest) {
  const supabase = await createServerSupabaseClient()

  const authHeader = request.headers.get("authorization")
  if (!authHeader?.startsWith("Bearer ")) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  const apiKey = authHeader.slice(7)
  const userId = await getUserIdFromApiKey(supabase, apiKey)
  if (!userId) return NextResponse.json({ error: "Invalid API key" }, { status: 401 })

  const body = await request.json()
  const { tool, input = {} } = body

  if (tool === "list_contacts") {
    let query = supabase.from("contacts").select("*").eq("user_id", userId)
    if (input.search) query = query.ilike("full_name", `%${input.search}%`)
    const { data, error } = await query
    if (error) return NextResponse.json({ error: error.message }, { status: 500 })
    return NextResponse.json({ result: data })
  }

  if (tool === "create_contact") {
    if (!input.full_name) return NextResponse.json({ error: "full_name required" }, { status: 400 })
    const { data, error } = await supabase.from("contacts").insert({ user_id: userId, ...input }).select().single()
    if (error) return NextResponse.json({ error: error.message }, { status: 500 })
    return NextResponse.json({ result: data })
  }

  if (tool === "list_deals") {
    let query = supabase.from("deals").select("*").eq("user_id", userId)
    if (input.stage) query = query.eq("stage", input.stage)
    const { data, error } = await query
    if (error) return NextResponse.json({ error: error.message }, { status: 500 })
    return NextResponse.json({ result: data })
  }

  if (tool === "create_deal") {
    if (!input.title) return NextResponse.json({ error: "title required" }, { status: 400 })
    const { data, error } = await supabase.from("deals").insert({ user_id: userId, stage: "lead", ...input }).select().single()
    if (error) return NextResponse.json({ error: error.message }, { status: 500 })
    return NextResponse.json({ result: data })
  }

  return NextResponse.json({ error: "Unknown tool" }, { status: 400 })
}
