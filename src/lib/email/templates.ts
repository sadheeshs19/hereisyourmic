const siteUrl = process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'

function emailShell(bodyHtml: string): string {
  return `<!doctype html>
<html>
  <body style="margin:0;padding:0;background:#1A1714;">
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#1A1714;padding:40px 16px;">
      <tr>
        <td align="center">
          <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:480px;background:#242018;border-radius:20px;overflow:hidden;">
            <tr>
              <td style="padding:32px 32px 8px;text-align:center;">
                <span style="font-family:Georgia,'Times New Roman',serif;font-style:italic;font-weight:700;font-size:20px;color:#F5F0E8;">
                  Here Is Your <span style="color:#C9A4E8;">Mic</span>
                </span>
              </td>
            </tr>
            <tr>
              <td style="padding:8px 32px 36px;color:#F5F0E8;font-family:Arial,Helvetica,sans-serif;font-size:15px;line-height:1.6;">
                ${bodyHtml}
              </td>
            </tr>
          </table>
          <p style="color:rgba(245,240,232,0.35);font-size:12px;font-family:Arial,Helvetica,sans-serif;margin-top:20px;">
            Here Is Your Mic &middot; you're receiving this because you have an account with us.
          </p>
        </td>
      </tr>
    </table>
  </body>
</html>`
}

function ctaButton(href: string, label: string): string {
  return `<table role="presentation" cellpadding="0" cellspacing="0" style="margin:8px 0 4px;">
    <tr>
      <td style="border-radius:50px;background:#F5F0E8;">
        <a href="${href}" style="display:inline-block;padding:14px 32px;color:#1A1714;font-weight:700;font-size:15px;text-decoration:none;border-radius:50px;font-family:Arial,Helvetica,sans-serif;">${label}</a>
      </td>
    </tr>
  </table>`
}

function heading(text: string): string {
  return `<h1 style="font-family:Georgia,'Times New Roman',serif;font-size:22px;font-weight:700;margin:0 0 12px;color:#F5F0E8;">${text}</h1>`
}

export function welcomeEmail({ startDate }: { startDate: string }) {
  return {
    subject: `You're in! Your monthly plan starts ${startDate}`,
    html: emailShell(`
      ${heading('You&rsquo;re in \u{1F399}️')}
      <p>Your <strong>Monthly Plan</strong> is locked in and starts <strong>${startDate}</strong>. Unlimited daily takes for 30 days, each with full AI feedback.</p>
      <p>One surprise topic. Sixty seconds. No retakes.</p>
      ${ctaButton(`${siteUrl}/dashboard`, 'Go to your dashboard →')}
    `),
  }
}

export function dailyReminderEmail({ dayNumber, totalDays, streak }: { dayNumber: number; totalDays: number; streak: number }) {
  return {
    subject: streak > 0 ? `Keep your ${streak}-day streak alive` : `Day ${dayNumber} is waiting for you`,
    html: emailShell(`
      ${heading("Today's take is ready")}
      <p>Day ${dayNumber} of ${totalDays}. Sixty seconds is all it takes${streak > 0 ? ` to keep your ${streak}-day streak going` : ''}.</p>
      ${ctaButton(`${siteUrl}/record`, "Record today's take →")}
    `),
  }
}

export function streakMilestoneEmail({ streak }: { streak: number }) {
  return {
    subject: `${streak}-day streak — you're on fire`,
    html: emailShell(`
      ${heading(`${streak} days in a row \u{1F525}`)}
      <p>Most people quit by day two. You're ${streak} takes deep — that's exactly how "dangerously articulate" gets built.</p>
      ${ctaButton(`${siteUrl}/dashboard`, 'See your progress →')}
    `),
  }
}

export function challengeCompleteEmail({ type }: { type: string }) {
  const planLabel = type === 'monthly' ? 'monthly plan' : `${type} challenge`
  return {
    subject: `You finished your ${planLabel}`,
    html: emailShell(`
      ${heading('Plan complete \u{1F389}')}
      <p>Every single day, done. Look back at your takes and see how far your voice has come.</p>
      ${ctaButton(`${siteUrl}/dashboard`, 'See your progress →')}
    `),
  }
}
