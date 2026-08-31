import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import RecordFlow from '@/components/record/RecordFlow'

const DAY_MS = 24 * 60 * 60 * 1000

function toDateStr(d: Date) {
  return d.toISOString().slice(0, 10)
}

export default async function RecordPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) redirect('/auth')

  const { data: challenge } = await supabase
    .from('challenges')
    .select('id, type, start_date, end_date, status')
    .eq('user_id', user.id)
    .eq('status', 'active')
    .single()

  const todayStr = toDateStr(new Date())
  const dayNumber = challenge
    ? Math.floor((new Date(`${todayStr}T00:00:00Z`).getTime() - new Date(`${challenge.start_date}T00:00:00Z`).getTime()) / DAY_MS) + 1
    : null

  return (
    <RecordFlow
      challengeId={challenge?.id ?? null}
      challengeType={challenge?.type ?? null}
      dayNumber={dayNumber}
    />
  )
}
