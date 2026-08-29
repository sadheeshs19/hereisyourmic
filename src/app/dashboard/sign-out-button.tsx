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
      background: 'rgba(245,240,232,0.06)', border: '1px solid rgba(245,240,232,0.1)',
      borderRadius: 10, padding: '8px 16px', color: 'rgba(245,240,232,0.5)',
      fontSize: 13, fontWeight: 600, cursor: 'pointer', fontFamily: 'inherit',
    }}>
      Sign Out
    </button>
  )
}