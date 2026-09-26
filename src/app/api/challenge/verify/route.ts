import { createClient } from '@/lib/supabase/server'
import { NextResponse } from 'next/server'
import crypto from 'crypto'
import { sendEmail } from '@/lib/email/resend'
import { welcomeEmail } from '@/lib/email/templates'

export async function POST(request: Request) {
  try {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return NextResponse.json({ error: 'Not authenticated' }, { status: 401 })

    const {
      razorpay_order_id,
      razorpay_payment_id,
      razorpay_signature,
      challengeType,
    } = await request.json()

    // Verify signature
    const body = razorpay_order_id + '|' + razorpay_payment_id
    const expectedSignature = crypto
      .createHmac('sha256', process.env.RAZORPAY_KEY_SECRET!)
      .update(body)
      .digest('hex')

    if (expectedSignature !== razorpay_signature) {
      return NextResponse.json({ error: 'Invalid payment signature' }, { status: 400 })
    }

    // Payment verified — create the challenge
    const days = challengeType === 'monthly' ? 30 : 14
    const startDate = new Date()
    startDate.setDate(startDate.getDate() + 1) // starts tomorrow
    const endDate = new Date(startDate)
    endDate.setDate(endDate.getDate() + days)

    const amount = challengeType === 'monthly' ? 39900 : 89900

    const { data: challenge, error } = await supabase
      .from('challenges')
      .insert({
        user_id: user.id,
        type: challengeType,
        amount_paid: amount,
        cashback_earned: 0,
        start_date: startDate.toISOString().split('T')[0],
        end_date: endDate.toISOString().split('T')[0],
        status: 'active',
        stripe_payment_intent: razorpay_payment_id, // reusing this column for razorpay ID
      })
      .select()
      .single()

    if (error) throw error

    if (user.email) {
      const { subject, html } = welcomeEmail({
        type: challengeType,
        startDate: startDate.toLocaleDateString('en-IN', { day: 'numeric', month: 'long' }),
      })
      void sendEmail(user.email, subject, html)
    }

    return NextResponse.json({ success: true, challenge })
  } catch (err) {
    console.error('Verification error:', err)
    return NextResponse.json({ error: 'Payment verification failed' }, { status: 500 })
  }
}