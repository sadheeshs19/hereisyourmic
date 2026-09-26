import { NextRequest, NextResponse } from 'next/server'
import { createAdminClient } from '@/lib/supabase/admin'
import { sendEmail } from '@/lib/email/resend'
import { dailyReminderEmail } from '@/lib/email/templates'

const DAY_MS = 24 * 60 * 60 * 1000

function toDateStr(d: Date) {
  return d.toISOString().slice(0, 10)
}

function totalDaysFor(type: string) {
  return type === 'monthly' ? 30 : 14
}

function computeStreak(completedDates: Set<string>, from: Date): number {
  let cursor = new Date(from)
  let streak = 0
  while (completedDates.has(toDateStr(cursor))) {
    streak++
    cursor = new Date(cursor.getTime() - DAY_MS)
  }
  return streak
}

// Intended to be hit once a day by an external scheduler (e.g. Vercel Cron) with
// `Authorization: Bearer ${CRON_SECRET}`. Not wired to any in-app user action —
// by definition it targets users who have NOT recorded yet today.
export async function GET(request: NextRequest) {
  if (request.headers.get('authorization') !== `Bearer ${process.env.CRON_SECRET}`) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const supabase = createAdminClient()
  const todayStr = toDateStr(new Date())
  const yesterday = new Date(Date.now() - DAY_MS)

  const { data: challenges } = await supabase
    .from('challenges')
    .select('id, user_id, type, start_date')
    .eq('status', 'active')

  if (!challenges || challenges.length === 0) {
    return NextResponse.json({ sent: 0 })
  }

  const userIds = challenges.map((c) => c.user_id)

  const [{ data: allRecords }, { data: profiles }] = await Promise.all([
    supabase.from('daily_records').select('user_id, completed_at').in('user_id', userIds),
    supabase.from('profiles').select('id, email').in('id', userIds),
  ])

  const emailByUser = new Map((profiles ?? []).map((p) => [p.id, p.email]))
  const recordedDatesByUser = new Map<string, Set<string>>()
  for (const r of allRecords ?? []) {
    const dates = recordedDatesByUser.get(r.user_id) ?? new Set<string>()
    dates.add(toDateStr(new Date(r.completed_at)))
    recordedDatesByUser.set(r.user_id, dates)
  }

  let sent = 0
  for (const challenge of challenges) {
    const totalDays = totalDaysFor(challenge.type)
    const dayNumber = Math.floor(
      (new Date(`${todayStr}T00:00:00Z`).getTime() - new Date(`${challenge.start_date}T00:00:00Z`).getTime()) / DAY_MS
    ) + 1
    if (dayNumber < 1 || dayNumber > totalDays) continue

    const dates = recordedDatesByUser.get(challenge.user_id) ?? new Set<string>()
    if (dates.has(todayStr)) continue // already recorded today, no nudge needed

    const email = emailByUser.get(challenge.user_id)
    if (!email) continue

    const streak = computeStreak(dates, yesterday)
    const { subject, html } = dailyReminderEmail({ dayNumber, totalDays, streak })
    await sendEmail(email, subject, html)
    sent++
  }

  return NextResponse.json({ sent })
}
