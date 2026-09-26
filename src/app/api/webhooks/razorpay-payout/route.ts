import { createAdminClient } from '@/lib/supabase/admin'
import { NextResponse } from 'next/server'
import crypto from 'crypto'
import { sendEmail } from '@/lib/email/resend'
import { payoutFailedEmail } from '@/lib/email/templates'
import { SUPPORT_EMAIL, type PayoutStatus } from '@/lib/payout'

type PayoutEntity = {
  id: string
  amount: number
  status: string
  notes?: { challenge_id?: string }
}

const EVENT_STATUS: Record<string, PayoutStatus> = {
  'payout.processed': 'paid',
  'payout.failed': 'failed',
  // A reversal means the money bounced back after initially going out.
  'payout.reversed': 'failed',
}

function isValidSignature(rawBody: string, signature: string | null, secret: string) {
  if (!signature) return false
  const expected = crypto.createHmac('sha256', secret).update(rawBody).digest('hex')
  const a = Buffer.from(expected)
  const b = Buffer.from(signature)
  return a.length === b.length && crypto.timingSafeEqual(a, b)
}

export async function POST(request: Request) {
  const secret = process.env.RAZORPAY_WEBHOOK_SECRET
  if (!secret) {
    console.error('Payout webhook: RAZORPAY_WEBHOOK_SECRET is not set')
    return NextResponse.json({ error: 'Webhook not configured' }, { status: 500 })
  }

  const rawBody = await request.text()
  if (!isValidSignature(rawBody, request.headers.get('x-razorpay-signature'), secret)) {
    return NextResponse.json({ error: 'Invalid signature' }, { status: 400 })
  }

  const event = JSON.parse(rawBody)
  const newStatus = EVENT_STATUS[event.event]
  const payout: PayoutEntity | undefined = event.payload?.payout?.entity
  // Acknowledge events we don't act on so Razorpay stops retrying them.
  if (!newStatus || !payout) return NextResponse.json({ received: true })

  const admin = createAdminClient()

  let { data: challenge } = await admin
    .from('challenges')
    .select('id, user_id')
    .eq('razorpay_payout_id', payout.id)
    .maybeSingle()
  // The webhook can beat /api/payout to saving the payout id — fall back to the notes.
  if (!challenge && payout.notes?.challenge_id) {
    ({ data: challenge } = await admin
      .from('challenges')
      .select('id, user_id')
      .eq('id', payout.notes.challenge_id)
      .maybeSingle())
  }
  if (!challenge) {
    console.error(`Payout webhook: no challenge for payout ${payout.id}`)
    return NextResponse.json({ received: true })
  }

  // Only act on a real transition so webhook retries don't send duplicate emails.
  const { data: updated, error } = await admin
    .from('challenges')
    .update({ payout_status: newStatus, razorpay_payout_id: payout.id })
    .eq('id', challenge.id)
    .neq('payout_status', newStatus)
    .select('id')
    .maybeSingle()

  if (error) {
    console.error('Payout webhook update error:', error)
    return NextResponse.json({ error: 'Update failed' }, { status: 500 })
  }

  if (updated && newStatus === 'failed') {
    const { data: { user } } = await admin.auth.admin.getUserById(challenge.user_id)
    if (user?.email) {
      const { subject, html } = payoutFailedEmail({
        amount: Math.floor(payout.amount / 100),
        supportEmail: SUPPORT_EMAIL,
      })
      await sendEmail(user.email, subject, html)
    }
  }

  return NextResponse.json({ received: true })
}
