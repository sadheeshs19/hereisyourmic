'use client'

import { useRouter } from 'next/navigation'

export default function SignOutButton() {
  const router = useRouter()

  const handleSignOut = async () => {
    await fetch('/api/auth/session', { method: 'DELETE' })
    router.push('/auth')
    router.refresh()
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
