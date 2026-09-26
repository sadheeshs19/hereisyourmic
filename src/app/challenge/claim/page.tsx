import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import Link from 'next/link'
import { CHALLENGE_CASHBACK_TARGET } from '@/lib/payout'
import ClaimForm from './claim-form'

export default async function ClaimCashbackPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) redirect('/auth')

  const { data: challenge } = await supabase
    .from('challenges')
    .select('id, cashback_earned, payout_status')
    .eq('user_id', user.id)
    .eq('type', '14-day')
    .eq('status', 'completed')
    .order('start_date', { ascending: false })
    .limit(1)
    .maybeSingle()

  // Nothing to claim (not finished yet, or already claimed) — the dashboard shows the right state.
  if (!challenge || challenge.payout_status !== 'pending' || !challenge.cashback_earned) {
    redirect('/dashboard')
  }

  const { data: profile } = await supabase
    .from('profiles')
    .select('upi_id')
    .eq('id', user.id)
    .single()

  const earnedRupees = Math.floor(Math.min(challenge.cashback_earned, CHALLENGE_CASHBACK_TARGET) / 100)

  return (
    <div style={{
      minHeight: '100vh', background: 'var(--bg)', color: 'var(--heading)',
      fontFamily: 'var(--font-body)',
    }}>
      {/* Header */}
      <div style={{
        display: 'flex', justifyContent: 'space-between', alignItems: 'center',
        padding: '18px 24px', maxWidth: 700, margin: '0 auto',
      }}>
        <Link href="/dashboard" style={{
          color: 'var(--muted)', fontSize: 14, textDecoration: 'none',
        }}>← Back</Link>
        <div style={{
          fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: 18,
        }}>
          Here Is Your <span style={{ color: 'var(--accent)' }}>Mic</span>
        </div>
        <div style={{ width: 40 }} />
      </div>

      <main style={{ maxWidth: 440, margin: '0 auto', padding: '48px 24px 60px', textAlign: 'center' }}>
        <p style={{ fontSize: 40, margin: '0 0 12px' }}>🎉</p>
        <h1 style={{
          fontFamily: 'var(--font-display)', fontWeight: 700,
          fontSize: 34, margin: '0 0 8px', color: 'var(--heading)',
        }}>
          Claim Your Cashback
        </h1>
        <p style={{ color: 'var(--body)', fontSize: 15, margin: '0 0 28px' }}>
          You showed up every single day. You earned
        </p>
        <p style={{
          fontFamily: 'var(--font-display)', fontWeight: 700,
          fontSize: 56, lineHeight: 1, color: 'var(--accent)', margin: '0 0 36px',
        }}>
          ₹{earnedRupees}
        </p>

        <ClaimForm savedUpiId={profile?.upi_id ?? ''} />
      </main>
    </div>
  )
}
