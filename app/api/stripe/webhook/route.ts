import { NextRequest, NextResponse } from "next/server"
import { stripe } from "@/lib/stripe"
import { createServerClient } from "@supabase/ssr"

const supabaseAdmin = createServerClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL || "https://placeholder.supabase.co",
  process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || "placeholder-key",
  { cookies: { getAll: () => [], setAll: () => {} } }
)

export async function POST(request: NextRequest) {
  if (!stripe) return NextResponse.json({ error: "Stripe not configured" }, { status: 503 })

  const body = await request.text()
  const sig = request.headers.get("stripe-signature")
  const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET

  if (!sig || !webhookSecret) return NextResponse.json({ error: "Missing signature" }, { status: 400 })

  let event: any
  try {
    event = stripe.webhooks.constructEvent(body, sig, webhookSecret)
  } catch (err: any) {
    return NextResponse.json({ error: `Webhook Error: ${err.message}` }, { status: 400 })
  }

  if (event.type === "checkout.session.completed") {
    const session = event.data.object
    const { user_id, plan } = session.metadata || {}
    if (user_id) {
      await supabaseAdmin.from("profiles").update({
        plan,
        stripe_customer_id: session.customer,
        stripe_subscription_id: session.subscription,
      }).eq("id", user_id)
    }
  }

  if (event.type === "customer.subscription.deleted") {
    const subscription = event.data.object
    const { data: profile } = await supabaseAdmin.from("profiles").select("id").eq("stripe_customer_id", subscription.customer).single()
    if (profile) {
      await supabaseAdmin.from("profiles").update({ plan: "free", stripe_subscription_id: null }).eq("id", profile.id)
    }
  }

  return NextResponse.json({ received: true })
}
