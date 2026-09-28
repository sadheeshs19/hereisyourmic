// Where to send someone after they sign in. Only same-site paths are
// allowed ("/record", "/challenge/pick?x=1"), so a crafted ?next= can't
// bounce people to another website.
export function safeNext(value: string | null | undefined, fallback = '/dashboard') {
  if (!value || !value.startsWith('/') || value.startsWith('//') || value.startsWith('/\\')) {
    return fallback
  }
  return value
}
