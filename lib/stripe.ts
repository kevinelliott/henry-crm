import Stripe from 'stripe'
export const stripe = process.env.STRIPE_SECRET_KEY
  ? new Stripe(process.env.STRIPE_SECRET_KEY, { apiVersion: '2025-01-27.acacia' })
  : null
export const PLANS = {
  free: { name: 'Free', price: 0 },
  pro: { name: 'Pro', price: 9, priceId: process.env.STRIPE_PRO_PRICE_ID },
  growth: { name: 'Growth', price: 29, priceId: process.env.STRIPE_GROWTH_PRICE_ID },
}
