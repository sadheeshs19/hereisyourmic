import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import Link from 'next/link'
import SignOutButton from './sign-out-button'

export default async function DashboardPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) redirect('/auth')

  const { data: profile } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', user.id)
    .single()

  const { data: challenge } = await supabase
    .from('challenges')
    .select('*')
    .eq('user_id', user.id)
    .eq('status', 'active')
    .single()

  const { data: records } = await supabase
    .from('daily_records')
    .select('*')
    .eq('user_id', user.id)
    .order('completed_at', { ascending: false })
    .limit(10)

  const streak = records?.length || 0
  const name = profile?.display_name || user.email?.split('@')[0] || 'Speaker'

  return (
    <div style={{
      minHeight: '100vh', background: '#1A1714',
      fontFamily: "'DM Sans', system-ui, sans-serif", color: '#F5F0E8',
    }}>
      {/* Header */}
      <header style={{
        display: 'flex', justifyContent: 'space-between', alignItems: 'center',
        padding: '18px 24px', maxWidth: 700, margin: '0 auto',
      }}>
        <div style={{
          fontFamily: "'Playfair Display', Georgia, serif",
          fontSize: 18, fontWeight: 700, fontStyle: 'italic',
        }}>
          Here Is Your <span style={{ color: '#C9A4E8' }}>Mic</span>
        </div>
        <SignOutButton />
      </header>

      <main style={{ maxWidth: 700, margin: '0 auto', padding: '0 24px 60px' }}>
        {/* Welcome */}
        <div style={{ padding: '32px 0 28px' }}>
          <h1 style={{
            fontFamily: "'Playfair Display', Georgia, serif",
            fontSize: 32, fontWeight: 700, margin: '0 0 4px',
          }}>
            Hey, {name} 👋
          </h1>
          <p style={{ color: 'rgba(245,240,232,0.45)', fontSize: 15, margin: 0 }}>
            Ready to sharpen your voice today?
          </p>
        </div>

        {/* Stats Row */}
        <div style={{
          display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 12,
          marginBottom: 28,
        }}>
          <div style={{
            background: '#242018', border: '1px solid rgba(245,240,232,0.08)',
            borderRadius: 16, padding: '20px 18px', textAlign: 'center',
          }}>
            <p style={{ fontSize: 28, fontWeight: 800, margin: '0 0 2px', color: '#C9A4E8' }}>
              🔥 {streak}
            </p>
            <p style={{ fontSize: 12, color: 'rgba(245,240,232,0.4)', margin: 0, fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.08em' }}>
              Takes
            </p>
          </div>
          <div style={{
            background: '#242018', border: '1px solid rgba(245,240,232,0.08)',
            borderRadius: 16, padding: '20px 18px', textAlign: 'center',
          }}>
            <p style={{ fontSize: 28, fontWeight: 800, margin: '0 0 2px', color: '#F2C94C' }}>
              ${challenge ? Math.floor((challenge.cashback_earned || 0) / 100) : 0}
            </p>
            <p style={{ fontSize: 12, color: 'rgba(245,240,232,0.4)', margin: 0, fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.08em' }}>
              Earned Back
            </p>
          </div>
          <div style={{
            background: '#242018', border: '1px solid rgba(245,240,232,0.08)',
            borderRadius: 16, padding: '20px 18px', textAlign: 'center',
          }}>
            <p style={{ fontSize: 28, fontWeight: 800, margin: '0 0 2px', color: '#34D399' }}>
              {challenge ? challenge.type : '—'}
            </p>
            <p style={{ fontSize: 12, color: 'rgba(245,240,232,0.4)', margin: 0, fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.08em' }}>
              Challenge
            </p>
          </div>
        </div>

        {/* Main CTA */}
        <Link href="/record" style={{
          display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 10,
          background: '#F5F0E8', color: '#1A1714', borderRadius: 16,
          padding: '20px', fontSize: 17, fontWeight: 700, textDecoration: 'none',
          marginBottom: 16, boxShadow: '0 4px 20px rgba(245,240,232,0.1)',
        }}>
          🎙️ Start Today's Take
        </Link>

        {!challenge && (
          <Link href="/challenge/pick" style={{
            display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8,
            background: 'rgba(201,164,232,0.1)', border: '1px solid rgba(201,164,232,0.22)',
            color: '#C9A4E8', borderRadius: 16, padding: '16px',
            fontSize: 15, fontWeight: 600, textDecoration: 'none', marginBottom: 28,
          }}>
            Pick a Challenge — earn $1/day back
          </Link>
        )}

        {/* Past Takes */}
        {records && records.length > 0 && (
          <div>
            <h2 style={{
              fontSize: 14, fontWeight: 700, textTransform: 'uppercase',
              letterSpacing: '0.1em', color: 'rgba(245,240,232,0.35)',
              marginBottom: 14,
            }}>
              Past Takes
            </h2>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              {records.map((r: any) => (
                <div key={r.id} style={{
                  background: '#242018', border: '1px solid rgba(245,240,232,0.06)',
                  borderRadius: 14, padding: '16px 18px',
                  display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                }}>
                  <div>
                    <p style={{ margin: '0 0 3px', fontSize: 15, fontWeight: 600 }}>
                      {r.topic}
                    </p>
                    <p style={{ margin: 0, fontSize: 12, color: 'rgba(245,240,232,0.3)' }}>
                      Day {r.day_number} · {new Date(r.completed_at).toLocaleDateString()}
                    </p>
                  </div>
                  <div style={{
                    background: `${(r.clarity_score || 0) >= 70 ? '#34D399' : (r.clarity_score || 0) >= 50 ? '#F2C94C' : '#E85D5D'}15`,
                    border: `1px solid ${(r.clarity_score || 0) >= 70 ? '#34D399' : (r.clarity_score || 0) >= 50 ? '#F2C94C' : '#E85D5D'}35`,
                    borderRadius: 8, padding: '4px 10px',
                    fontSize: 14, fontWeight: 800,
                    color: (r.clarity_score || 0) >= 70 ? '#34D399' : (r.clarity_score || 0) >= 50 ? '#F2C94C' : '#E85D5D',
                  }}>
                    {r.clarity_score || '—'}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {(!records || records.length === 0) && (
          <div style={{
            textAlign: 'center', padding: '40px 20px',
            background: '#242018', border: '1px solid rgba(245,240,232,0.06)',
            borderRadius: 16,
          }}>
            <p style={{ fontSize: 36, margin: '0 0 8px' }}>🎙️</p>
            <p style={{ color: 'rgba(245,240,232,0.45)', fontSize: 15, margin: 0 }}>
              No recordings yet. Take your first one!
            </p>
          </div>
        )}
      </main>
    </div>
  )
}