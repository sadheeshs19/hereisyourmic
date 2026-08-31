import { Resend } from 'resend'

export const resend = new Resend(process.env.RESEND_API_KEY)

// Swap this for your own verified sending domain once one is set up in Resend.
export const FROM_EMAIL = 'Here Is Your Mic <onboarding@resend.dev>'

export async function sendEmail(to: string, subject: string, html: string) {
  try {
    const { error } = await resend.emails.send({ from: FROM_EMAIL, to, subject, html })
    if (error) {
      console.error(`Email send failed (to=${to}, subject="${subject}"):`, error)
    }
  } catch (err) {
    console.error(`Email send threw (to=${to}, subject="${subject}"):`, err)
  }
}
