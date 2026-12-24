import { Platform } from 'react-native';
import Purchases, { INTRO_ELIGIBILITY_STATUS, PurchasesPackage } from 'react-native-purchases';

export type Plan = {
  id: 'annual' | 'monthly';
  title: string;
  price: string; // exactly as the store formats it, e.g. "$9.99"
  period: 'year' | 'month';
  perMonth?: string;
  saving?: number; // whole percent against twelve monthly payments
  trialDays?: number; // only set when this person can really get the trial
  pkg?: PurchasesPackage;
};

function perMonth(pkg: PurchasesPackage): string | undefined {
  const p = pkg.product;
  if (!p.price) return undefined;
  try {
    return new Intl.NumberFormat(undefined, { style: 'currency', currency: p.currencyCode }).format(p.price / 12);
  } catch {
    return undefined;
  }
}

const UNIT_DAYS: Record<string, number> = { DAY: 1, WEEK: 7, MONTH: 30, YEAR: 365 };

async function trialDaysFor(pkg: PurchasesPackage): Promise<number | undefined> {
  const intro = pkg.product.introPrice;
  if (!intro || intro.price !== 0) return undefined;
  if (Platform.OS === 'ios') {
    // Someone who has already used the trial must not be offered it again.
    try {
      const id = pkg.product.identifier;
      const res = await Purchases.checkTrialOrIntroductoryPriceEligibility([id]);
      if (res[id]?.status !== INTRO_ELIGIBILITY_STATUS.INTRO_ELIGIBILITY_STATUS_ELIGIBLE) return undefined;
    } catch {
      return undefined;
    }
  }
  const days = (UNIT_DAYS[intro.periodUnit] ?? 0) * intro.periodNumberOfUnits * Math.max(1, intro.cycles);
  return days || undefined;
}

// Reads the current offering. Every price and trial shown in the app starts here.
export async function loadPlans(): Promise<Plan[]> {
  const cur = (await Purchases.getOfferings()).current;
  const out: Plan[] = [];
  if (cur?.annual) {
    const year = cur.annual.product.price;
    const twelve = (cur.monthly?.product.price ?? 0) * 12;
    const saving = twelve > year ? Math.floor((1 - year / twelve) * 100) : 0;
    out.push({
      id: 'annual',
      title: 'Yearly',
      price: cur.annual.product.priceString,
      period: 'year',
      perMonth: perMonth(cur.annual),
      saving: saving > 0 ? saving : undefined,
      trialDays: await trialDaysFor(cur.annual),
      pkg: cur.annual,
    });
  }
  if (cur?.monthly) {
    out.push({ id: 'monthly', title: 'Monthly', price: cur.monthly.product.priceString, period: 'month', trialDays: await trialDaysFor(cur.monthly), pkg: cur.monthly });
  }
  return out;
}
