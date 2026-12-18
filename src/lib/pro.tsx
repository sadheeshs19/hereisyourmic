import AsyncStorage from '@react-native-async-storage/async-storage';
import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from 'react';
import { Platform } from 'react-native';

// RevenueCat keys come from EAS env / .env. With no key the app runs in "test mode":
// plans show sample prices, and only when EXPO_PUBLIC_TEST_PURCHASES=1 can Pro be unlocked without paying.
const IOS_KEY = process.env.EXPO_PUBLIC_RC_IOS_KEY ?? '';
const ANDROID_KEY = process.env.EXPO_PUBLIC_RC_ANDROID_KEY ?? '';
export const TEST_PURCHASES = process.env.EXPO_PUBLIC_TEST_PURCHASES === '1';
const ENTITLEMENT = 'pro';
const TEST_KEY = 'quillbill.testPro';

export type Plan = {
  id: 'yearly' | 'weekly';
  title: string;
  price: string;
  per: string;
  note: string;
  trialDays: number;
  pkg: unknown | null;
};

const SAMPLE_PLANS: Plan[] = [
  { id: 'yearly', title: 'Yearly', price: '$39.99', per: '/ year', note: 'Just $0.77 a week', trialDays: 3, pkg: null },
  { id: 'weekly', title: 'Weekly', price: '$4.99', per: '/ week', note: 'Cancel anytime', trialDays: 0, pkg: null },
];

type Pro = {
  isPro: boolean;
  plans: Plan[];
  live: boolean; // real store purchases available
  buy: (plan: Plan) => Promise<'done' | 'cancelled' | 'error' | 'unavailable'>;
  restore: () => Promise<boolean>;
};

const Ctx = createContext<Pro | null>(null);

function apiKey() {
  if (Platform.OS === 'ios') return IOS_KEY;
  if (Platform.OS === 'android') return ANDROID_KEY;
  return '';
}

export function ProProvider({ children }: { children: ReactNode }) {
  const [isPro, setPro] = useState(false);
  const [plans, setPlans] = useState<Plan[]>(SAMPLE_PLANS);
  const [live, setLive] = useState(false);

  useEffect(() => {
    const key = apiKey();
    if (!key) {
      if (TEST_PURCHASES) AsyncStorage.getItem(TEST_KEY).then((v) => setPro(v === '1'));
      return;
    }
    let cancelled = false;
    (async () => {
      try {
        const Purchases = (await import('react-native-purchases')).default;
        Purchases.configure({ apiKey: key });
        Purchases.addCustomerInfoUpdateListener((info) => setPro(!!info.entitlements.active[ENTITLEMENT]));
        const info = await Purchases.getCustomerInfo();
        if (!cancelled) setPro(!!info.entitlements.active[ENTITLEMENT]);
        const offerings = await Purchases.getOfferings();
        const pkgs = offerings.current?.availablePackages ?? [];
        const yearly = pkgs.find((p) => p.packageType === 'ANNUAL');
        const weekly = pkgs.find((p) => p.packageType === 'WEEKLY');
        const next: Plan[] = [];
        if (yearly) {
          const perWeek = yearly.product.price / 52;
          next.push({
            id: 'yearly',
            title: 'Yearly',
            price: yearly.product.priceString,
            per: '/ year',
            note: `Just ${yearly.product.currencyCode} ${perWeek.toFixed(2)} a week`,
            trialDays: yearly.product.introPrice?.price === 0 ? yearly.product.introPrice.periodNumberOfUnits * (yearly.product.introPrice.periodUnit === 'WEEK' ? 7 : 1) : 0,
            pkg: yearly,
          });
        }
        if (weekly) {
          next.push({ id: 'weekly', title: 'Weekly', price: weekly.product.priceString, per: '/ week', note: 'Cancel anytime', trialDays: 0, pkg: weekly });
        }
        if (!cancelled && next.length) {
          setPlans(next);
          setLive(true);
        }
      } catch {
        // stay on sample plans; buy() reports unavailable
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  const buy = useCallback(async (plan: Plan) => {
    if (!plan.pkg) {
      if (TEST_PURCHASES) {
        await AsyncStorage.setItem(TEST_KEY, '1');
        setPro(true);
        return 'done' as const;
      }
      return 'unavailable' as const;
    }
    try {
      const Purchases = (await import('react-native-purchases')).default;
      const res = await Purchases.purchasePackage(plan.pkg as never);
      const ok = !!res.customerInfo.entitlements.active[ENTITLEMENT];
      setPro(ok);
      return ok ? ('done' as const) : ('error' as const);
    } catch (e: unknown) {
      if (e && typeof e === 'object' && 'userCancelled' in e && (e as { userCancelled?: boolean }).userCancelled) return 'cancelled' as const;
      return 'error' as const;
    }
  }, []);

  const restore = useCallback(async () => {
    if (!apiKey()) return isPro;
    try {
      const Purchases = (await import('react-native-purchases')).default;
      const info = await Purchases.restorePurchases();
      const ok = !!info.entitlements.active[ENTITLEMENT];
      setPro(ok);
      return ok;
    } catch {
      return false;
    }
  }, [isPro]);

  return <Ctx.Provider value={{ isPro, plans, live, buy, restore }}>{children}</Ctx.Provider>;
}

export function usePro() {
  const s = useContext(Ctx);
  if (!s) throw new Error('ProProvider missing');
  return s;
}
