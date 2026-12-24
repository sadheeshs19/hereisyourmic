import { daysBetween, pretty, today } from './dates';
import { fmt, totals } from './money';
import type { Business, Doc } from './types';

export type Tone = 'friendly' | 'firm' | 'final';

export const TONES: { id: Tone; label: string }[] = [
  { id: 'friendly', label: 'Friendly' },
  { id: 'firm', label: 'Firm' },
  { id: 'final', label: 'Final' },
];

export function daysLate(d: Doc) {
  return Math.max(0, daysBetween(d.dueDate, today()));
}

export function suggestTone(d: Doc): Tone {
  const late = daysLate(d);
  return late >= 30 ? 'final' : late >= 10 ? 'firm' : 'friendly';
}

export function reminderText(d: Doc, b: Business, tone: Tone) {
  const amount = fmt(totals(d).total, b.currency);
  const late = daysLate(d);
  const when = late > 0 ? `was due on ${pretty(d.dueDate)}` : `is due on ${pretty(d.dueDate)}`;
  const hi = `Hi ${d.client.name || 'there'},`;
  const pay = b.paymentInfo.trim() ? `\n\nHow to pay:\n${b.paymentInfo.trim()}` : '';
  const bye = `\n\nThank you${b.name ? `,\n${b.name}` : ''}`;
  if (tone === 'friendly') {
    return `${hi}\n\nHope you're well. A quick reminder that invoice ${d.number} for ${amount} ${when}. If you've already paid, thank you, and please ignore this.${pay}${bye}`;
  }
  if (tone === 'firm') {
    return `${hi}\n\nInvoice ${d.number} for ${amount} ${when}${late > 0 ? ` and is now ${late} ${late === 1 ? 'day' : 'days'} late` : ''}. Please could you send the payment this week, or let me know the date I can expect it?${pay}${bye}`;
  }
  return `${hi}\n\nI've written before about invoice ${d.number} for ${amount}, which ${when}. I haven't received the payment yet. Please pay the full amount within 7 days, or contact me today if there is a problem with the invoice.${pay}${bye}`;
}
