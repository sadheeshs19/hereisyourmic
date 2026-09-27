import { createClient } from '@/lib/supabase/server'
import { NextResponse } from 'next/server'
import Razorpay from 'razorpay'

const razorpay = new Razorpay({
  key_id: process.env.RAZORPAY_KEY_ID!,
  key_secret: process.env.RAZORPAY_KEY_SECRET!,
})

export async function POST(request: Request) {
  try {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return NextResponse.json({ error: 'Not authenticated' }, { status: 401 })

    const { type } = await request.json()
    if (type !== 'monthly') return NextResponse.json({ error: 'Invalid plan' }, { status: 400 })
    const amount = 39900 // in paise (₹399 monthly plan)

    const order = await razorpay.orders.create({
      amount,
      currency: 'INR',
      // Razorpay caps receipt at 40 chars — keep it short instead of user.id + timestamp
      receipt: `ch_${user.id.slice(0, 8)}_${Date.now().toString(36)}`,
      notes: {
        userId: user.id,
        challengeType: type,
      },
    })

    return NextResponse.json({
      orderId: order.id,
      amount: order.amount,
      currency: order.currency,
      keyId: process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID,
    })
  } catch (err) {
    console.error('Razorpay order error:', err)
    return NextResponse.json({ error: 'Failed to create order' }, { status: 500 })
  }
}