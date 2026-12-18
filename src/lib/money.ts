import type { Doc, LineItem } from './types';

export const CURRENCIES: { code: string; label: string }[] = [
  { code: 'USD', label: 'US dollar' },
  { code: 'EUR', label: 'Euro' },
  { code: 'GBP', label: 'British pound' },
  { code: 'CAD', label: 'Canadian dollar' },
  { code: 'AUD', label: 'Australian dollar' },
  { code: 'NZD', label: 'New Zealand dollar' },
  { code: 'CHF', label: 'Swiss franc' },
  { code: 'SEK', label: 'Swedish krona' },
  { code: 'NOK', label: 'Norwegian krone' },
  { code: 'DKK', label: 'Danish krone' },
  { code: 'SGD', label: 'Singapore dollar' },
  { code: 'AED', label: 'UAE dirham' },
  { code: 'ZAR', label: 'South African rand' },
  { code: 'JPY', label: 'Japanese yen' },
  { code: 'MXN', label: 'Mexican peso' },
  { code: 'BRL', label: 'Brazilian real' },
  { code: 'INR', label: 'Indian rupee' },
  { code: 'PHP', label: 'Philippine peso' },
  { code: 'NGN', label: 'Nigerian naira' },
];

export function round2(n: number) {
  return Math.round((n + Number.EPSILON) * 100) / 100;
}

export function lineTotal(i: LineItem) {
  return round2((Number(i.qty) || 0) * (Number(i.rate) || 0));
}

export function totals(d: Pick<Doc, 'items' | 'taxRate' | 'discount' | 'discountType'>) {
  const subtotal = round2(d.items.reduce((s, i) => s + lineTotal(i), 0));
  const rawDiscount = d.discountType === 'percent' ? (subtotal * (Number(d.discount) || 0)) / 100 : Number(d.discount) || 0;
  const discount = round2(Math.min(Math.max(rawDiscount, 0), subtotal));
  const taxable = round2(subtotal - discount);
  const tax = round2((taxable * (Number(d.taxRate) || 0)) / 100);
  const total = round2(taxable + tax);
  return { subtotal, discount, tax, total };
}

export function fmt(amount: number, currency: string) {
  try {
    return new Intl.NumberFormat('en-US', { style: 'currency', currency }).format(amount);
  } catch {
    return `${currency} ${amount.toFixed(2)}`;
  }
}

export function parseNum(s: string): number {
  const n = parseFloat(String(s).replace(/,/g, '').replace(/[^0-9.\-]/g, ''));
  return Number.isFinite(n) ? n : 0;
}
