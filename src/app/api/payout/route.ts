import { createClient } from '@/lib/supabase/server'
import { createAdminClient } from '@/lib/supabase/admin'
import { NextResponse } from 'next/server'
import {
  CHALLENGE_CASHBACK_TARGET, CHALLENGE_DAYS, UPI_ID_PATTERN,
  createContact, createUpiFundAccount, createUpiPayout,
} from '@/lib/payout'

export async function POST(request: Request) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: 'Not authenticated' }, { status: 401 })

  if (!process.env.RAZORPAY_ACCOUNT_NUMBER) {
    console.error('Payout error: RAZORPAY_ACCOUNT_NUMBER is not set')
    return NextResponse.json({ error: 'Payouts are not configured yet' }, { status: 500 })
  }

  const body = await request.json().catch(() => ({}))
  // Payout fields are locked to the service role (see migration), so all writes go through admin.
  const admin = createAdminClient()

  const { data: profile } = await admin
    .from('profiles')
    .select('display_name, upi_id')
    .eq('id', user.id)
    .single()

  const upiId = String(body.upiId ?? profile?.upi_id ?? '').trim()
  if (!UPI_ID_PATTERN.test(upiId)) {
    return NextResponse.json({ error: 'Enter a valid UPI ID, like yourname@upi' }, { status: 400 })
  }

  const { data: challenge } = await admin
    .from('challenges')
    .select('id, type, status, cashback_earned, payout_status')
    .eq('user_id', user.id)
    .eq('type', '14-day')
    .eq('status', 'completed')
    .order('start_date', { ascending: false })
    .limit(1)
    .maybeSingle()

  if (!challenge) {
    return NextResponse.json({ error: 'Finish every day of your challenge to claim cashback' }, { status: 400 })
  }
  if (challenge.payout_status !== 'pending') {
    return NextResponse.json({ error: 'Cashback for this challenge has already been claimed' }, { status: 409 })
  }

  const { data: records } = await admin
    .from('daily_records')
    .select('day_number')
    .eq('challenge_id', challenge.id)
    .gte('day_number', 1)
    .lte('day_number', CHALLENGE_DAYS)
  const daysRecorded = new Set((records ?? []).map((r) => r.day_number)).size
  if (daysRecorded < CHALLENGE_DAYS) {
    return NextResponse.json({ error: 'Finish every day of your challenge to claim cashback' }, { status: 400 })
  }

  const amount = Math.min(challenge.cashback_earned || 0, CHALLENGE_CASHBACK_TARGET)
  if (amount <= 0) {
    return NextResponse.json({ error: 'No cashback to send for this challenge' }, { status: 400 })
  }

  await admin.from('profiles').update({ upi_id: upiId }).eq('id', user.id)

  // Claim the payout atomically so two concurrent requests can't both pay out.
  const { data: claimed } = await admin
    .from('challenges')
    .update({ payout_status: 'processing' })
    .eq('id', challenge.id)
    .eq('payout_status', 'pending')
    .select('id')
    .maybeSingle()
  if (!claimed) {
    return NextResponse.json({ error: 'Cashback for this challenge has already been claimed' }, { status: 409 })
  }

  try {
    const contact = await createContact({
      name: profile?.display_name || user.email?.split('@')[0] || 'Speaker',
      email: user.email ?? '',
      userId: user.id,
    })
    const fundAccount = await createUpiFundAccount({ contactId: contact.id, upiId })
    const payout = await createUpiPayout({
      fundAccountId: fundAccount.id,
      amount,
      challengeId: challenge.id,
      userId: user.id,
    })

    await admin.from('challenges').update({ razorpay_payout_id: payout.id }).eq('id', challenge.id)

    return NextResponse.json({ success: true, payoutStatus: 'processing', amount })
  } catch (err) {
    console.error('Payout error:', err)
    // Let the user retry. The payout request is idempotent per challenge, so a retry
    // after a timeout that actually went through won't send the money twice.
    await admin
      .from('challenges')
      .update({ payout_status: 'pending' })
      .eq('id', challenge.id)
      .eq('payout_status', 'processing')
    return NextResponse.json({ error: 'Could not send your cashback. Please try again.' }, { status: 502 })
  }
}
