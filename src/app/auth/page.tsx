import AuthForm from './AuthForm'
import { safeNext } from '@/lib/safe-next'

export default async function AuthPage({
  searchParams,
}: {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>
}) {
  const params = await searchParams
  const next = safeNext(typeof params.next === 'string' ? params.next : null)
  const googleFailed = params.error === 'google'
  return <AuthForm next={next} googleFailed={googleFailed} />
}
