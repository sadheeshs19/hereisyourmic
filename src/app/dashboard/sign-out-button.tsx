'use client'

import { createClient } from '@/lib/supabase/client'
import { useRouter } from 'next/navigation'

export default function SignOutButton() {
  const supabase = createClient()
  const router = useRouter()

  const handleSignOut = async () => {
    await supabase.auth.signOut()
    router.push('/auth')
  }

  return (
    <button onClick={handleSignOut} style={{
      background: 'transparent', border: '1px solid var(--hairline)',
      borderRadius: 999, padding: '8px 16px', color: 'var(--body)',
      fontSize: 13, fontWeight: 600, cursor: 'pointer', fontFamily: 'inherit',
    }}>
      Sign Out
    </button>
  )
}
