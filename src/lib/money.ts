export function money(n: number, currency?: string): string {
  const cur = currency || guessCurrency();
  try {
    return new Intl.NumberFormat(undefined, { style: 'currency', currency: cur, maximumFractionDigits: 0 }).format(Math.max(0, n));
  } catch {
    return `$${Math.round(Math.max(0, n))}`;
  }
}

export function guessCurrency(): string {
  try {
    const loc = Intl.DateTimeFormat().resolvedOptions().locale || 'en-US';
    const region = loc.split('-').pop()?.toUpperCase();
    const map: Record<string, string> = {
      US: 'USD', GB: 'GBP', AU: 'AUD', CA: 'CAD', NZ: 'NZD', IE: 'EUR', DE: 'EUR', FR: 'EUR', ES: 'EUR', IT: 'EUR', NL: 'EUR',
      SE: 'SEK', NO: 'NOK', DK: 'DKK', ZA: 'ZAR', SG: 'SGD',
    };
    return (region && map[region]) || 'USD';
  } catch {
    return 'USD';
  }
}
