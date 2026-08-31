import { createClient } from '@supabase/supabase-js'

// Service-role client for privileged, cross-user server jobs (e.g. the daily reminder cron).
// Never expose this client or the service role key to the browser.
export function createAdminClient() {
  return createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!,
    { auth: { persistSession: false } }
  )
}
