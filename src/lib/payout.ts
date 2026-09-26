export type PayoutStatus = 'pending' | 'processing' | 'paid' | 'failed'

// 14-day challenge: ₹450 back for finishing every day. The daily split lives in
// /api/record/save; this is also the hard ceiling on any single payout.
export const CHALLENGE_CASHBACK_TARGET = 45000 // paise
export const CHALLENGE_DAYS = 14

export const SUPPORT_EMAIL = process.env.NEXT_PUBLIC_SUPPORT_EMAIL || 'support@hereisyourmic.com'

// name@handle — Razorpay rejects anything else as a VPA.
export const UPI_ID_PATTERN = /^[a-zA-Z0-9._-]{2,256}@[a-zA-Z][a-zA-Z0-9.-]{1,64}$/

const RAZORPAY_BASE_URL = 'https://api.razorpay.com/v1'

export class RazorpayPayoutError extends Error {
  constructor(message: string, public status: number, public body: unknown) {
    super(message)
  }
}

async function razorpayPost<T>(path: string, body: object, headers: Record<string, string> = {}): Promise<T> {
  const auth = Buffer.from(`${process.env.RAZORPAY_KEY_ID}:${process.env.RAZORPAY_KEY_SECRET}`).toString('base64')
  const res = await fetch(`${RAZORPAY_BASE_URL}${path}`, {
    method: 'POST',
    headers: {
      Authorization: `Basic ${auth}`,
      'Content-Type': 'application/json',
      ...headers,
    },
    body: JSON.stringify(body),
  })
  const json = await res.json().catch(() => null)
  if (!res.ok) {
    const description = json?.error?.description ?? res.statusText
    throw new RazorpayPayoutError(`Razorpay ${path} failed: ${description}`, res.status, json)
  }
  return json as T
}

export function createContact({ name, email, userId }: { name: string; email: string; userId: string }) {
  return razorpayPost<{ id: string }>('/contacts', {
    name,
    email,
    type: 'customer',
    reference_id: userId.slice(0, 40),
  })
}

export function createUpiFundAccount({ contactId, upiId }: { contactId: string; upiId: string }) {
  return razorpayPost<{ id: string }>('/fund_accounts', {
    contact_id: contactId,
    account_type: 'vpa',
    vpa: { address: upiId },
  })
}

export function createUpiPayout({
  fundAccountId, amount, challengeId, userId,
}: { fundAccountId: string; amount: number; challengeId: string; userId: string }) {
  return razorpayPost<{ id: string; status: string }>(
    '/payouts',
    {
      account_number: process.env.RAZORPAY_ACCOUNT_NUMBER,
      fund_account_id: fundAccountId,
      amount,
      currency: 'INR',
      mode: 'UPI',
      purpose: 'cashback',
      queue_if_low_balance: true,
      reference_id: challengeId.slice(0, 40),
      narration: 'Here Is Your Mic cashback',
      notes: { challenge_id: challengeId, user_id: userId },
    },
    // One payout per challenge, even if the request is retried.
    { 'X-Payout-Idempotency': challengeId },
  )
}
