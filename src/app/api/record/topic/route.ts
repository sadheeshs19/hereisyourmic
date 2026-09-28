import { createAdminClient } from '@/lib/supabase/admin'
import { NextRequest, NextResponse } from 'next/server'

export async function GET(request: NextRequest) {
  const category = request.nextUrl.searchParams.get('category')

  const supabase = createAdminClient()
  let query = supabase.from('topics').select('id, category, prompt, times_used').eq('active', true)
  if (category) query = query.eq('category', category)

  const { data: topics, error } = await query

  if (error || !topics || topics.length === 0) {
    return NextResponse.json({ error: 'No topics available' }, { status: 500 })
  }

  const picked = topics[Math.floor(Math.random() * topics.length)]

  await supabase.from('topics').update({ times_used: (picked.times_used ?? 0) + 1 }).eq('id', picked.id)

  return NextResponse.json({ id: picked.id, category: picked.category, prompt: picked.prompt })
}
