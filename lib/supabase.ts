import { createBrowserClient } from "@supabase/ssr"
import { createClient as createSupabaseClient } from "@supabase/supabase-js"

const url = process.env.NEXT_PUBLIC_SUPABASE_URL || "https://placeholder.supabase.co"
const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || "placeholder-key"
const svcKey = process.env.SUPABASE_SERVICE_ROLE_KEY || "placeholder-service-key"

export function createClient() { return createBrowserClient(url, key) }
export const supabase = createBrowserClient(url, key)
export const supabaseAdmin = createSupabaseClient(url, svcKey)
