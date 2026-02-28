import { NextRequest, NextResponse } from 'next/server'
import { supabaseAdmin } from '@/lib/supabase'

const tools = [
  {
    name: 'list_contacts',
    description: 'List CRM contacts with optional search query',
    inputSchema: {
      type: 'object',
      properties: {
        user_id: { type: 'string', description: 'User ID to fetch contacts for' },
        q: { type: 'string', description: 'Search query (name or email)' },
        limit: { type: 'number', description: 'Max results (default 20)' },
      },
      required: ['user_id'],
    },
  },
  {
    name: 'create_contact',
    description: 'Create a new contact in the CRM',
    inputSchema: {
      type: 'object',
      properties: {
        user_id: { type: 'string', description: 'User ID' },
        first_name: { type: 'string', description: 'First name' },
        last_name: { type: 'string', description: 'Last name' },
        email: { type: 'string', description: 'Email address' },
        phone: { type: 'string', description: 'Phone number' },
        title: { type: 'string', description: 'Job title' },
      },
      required: ['user_id', 'first_name'],
    },
  },
  {
    name: 'list_deals',
    description: 'List deals from the pipeline with optional stage filter',
    inputSchema: {
      type: 'object',
      properties: {
        user_id: { type: 'string', description: 'User ID' },
        stage: { type: 'string', description: 'Filter by stage: Lead, Qualified, Proposal, Won, Lost' },
      },
      required: ['user_id'],
    },
  },
  {
    name: 'create_deal',
    description: 'Create a new deal in the pipeline',
    inputSchema: {
      type: 'object',
      properties: {
        user_id: { type: 'string', description: 'User ID' },
        title: { type: 'string', description: 'Deal title' },
        value: { type: 'number', description: 'Deal value in USD' },
        stage: { type: 'string', description: 'Pipeline stage: Lead, Qualified, Proposal, Won, Lost' },
        contact_id: { type: 'string', description: 'Associated contact ID' },
        company_id: { type: 'string', description: 'Associated company ID' },
        notes: { type: 'string', description: 'Deal notes' },
      },
      required: ['user_id', 'title'],
    },
  },
]

async function handleToolCall(name: string, input: Record<string, any>) {
  switch (name) {
    case 'list_contacts': {
      let query = supabaseAdmin
        .from('contacts')
        .select('*')
        .eq('user_id', input.user_id)
        .order('created_at', { ascending: false })
        .limit(input.limit || 20)
      if (input.q) {
        query = query.or(`first_name.ilike.%${input.q}%,last_name.ilike.%${input.q}%,email.ilike.%${input.q}%`)
      }
      const { data, error } = await query
      if (error) return { error: error.message }
      return { contacts: data, count: data?.length || 0 }
    }

    case 'create_contact': {
      const { user_id, ...rest } = input
      const { data, error } = await supabaseAdmin
        .from('contacts')
        .insert({ ...rest, user_id })
        .select()
        .single()
      if (error) return { error: error.message }
      return { contact: data }
    }

    case 'list_deals': {
      let query = supabaseAdmin
        .from('deals')
        .select('*, contacts(first_name, last_name), companies(name)')
        .eq('user_id', input.user_id)
        .order('created_at', { ascending: false })
      if (input.stage) {
        query = query.eq('stage', input.stage)
      }
      const { data, error } = await query
      if (error) return { error: error.message }
      return { deals: data, count: data?.length || 0 }
    }

    case 'create_deal': {
      const { user_id, ...rest } = input
      const { data, error } = await supabaseAdmin
        .from('deals')
        .insert({ ...rest, user_id, stage: rest.stage || 'Lead' })
        .select()
        .single()
      if (error) return { error: error.message }
      return { deal: data }
    }

    default:
      return { error: `Unknown tool: ${name}` }
  }
}

export async function GET() {
  return NextResponse.json({ tools })
}

export async function POST(req: NextRequest) {
  const body = await req.json()
  const { method, params } = body

  if (method === 'tools/list') {
    return NextResponse.json({ tools })
  }

  if (method === 'tools/call') {
    const { name, arguments: args } = params
    const result = await handleToolCall(name, args || {})
    return NextResponse.json({ result })
  }

  return NextResponse.json({ error: 'Unknown method' }, { status: 400 })
}
