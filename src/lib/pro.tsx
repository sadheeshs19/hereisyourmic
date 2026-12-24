import AsyncStorage from '@react-native-async-storage/async-storage';
import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from 'react';
import { Platform } from 'react-native';

// RevenueCat keys come from EAS env / .env. Prices on screen always come from the App Store.
// Sample prices exist only for test builds (EXPO_PUBLIC_TEST_PURCHASES=1), where Pro unlocks without paying.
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
  { id: 'yearly', title: 'Yearly', price: '$39.99', per: 'a year', note: 'Works out at $0.77 a week', trialDays: 3, pkg: null },
  { id: 'weekly', title: 'Weekly', price: '$4.99', per: 'a week', note: 'Billed every week', trialDays: 0, pkg: null },
];

type Pro = {
  isPro: boolean;
  plans: Plan[];
  state: 'loading' | 'ready' | 'failed'; // failed = the App Store gave us no plans
  reload: () => void;
  buy: (plan: Plan) => Promise<'done' | 'cancelled' | 'error' | 'unavailable'>;
  restore: () => Promise<boolean>;
};

const Ctx = createContext<Pro | null>(null);

const UNIT_DAYS: Record<string, number> = { DAY: 1, WEEK: 7, MONTH: 30, YEAR: 365 };

function apiKey() {
  if (Platform.OS === 'ios') return IOS_KEY;
  if (Platform.OS === 'android') return ANDROID_KEY;
  return '';
}

export function ProProvider({ children }: { children: ReactNode }) {
  const [isPro, setPro] = useState(false);
  const [plans, setPlans] = useState<Plan[]>(TEST_PURCHASES ? SAMPLE_PLANS : []);
  const [state, setState] = useState<Pro['state']>(TEST_PURCHASES ? 'ready' : apiKey() ? 'loading' : 'failed');
  const [attempt, setAttempt] = useState(0);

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
        if (!(await Purchases.isConfigured())) {
          Purchases.configure({ apiKey: key });
          Purchases.addCustomerInfoUpdateListener((info) => setPro(!!info.entitlements.active[ENTITLEMENT]));
        }
        // Entitlement and plans load separately, so a paying customer keeps Pro even if plans fail to load.
        Purchases.getCustomerInfo()
          .then((info) => !cancelled && setPro(!!info.entitlements.active[ENTITLEMENT]))
          .catch(() => {});
        const offerings = await Purchases.getOfferings();
        const pkgs = offerings.current?.availablePackages ?? [];
        const yearly = pkgs.find((p) => p.packageType === 'ANNUAL');
        const weekly = pkgs.find((p) => p.packageType === 'WEEKLY');
        const next: Plan[] = [];
        if (yearly) {
          const intro = yearly.product.introPrice;
          let trialDays = intro?.price === 0 ? intro.periodNumberOfUnits * (UNIT_DAYS[intro.periodUnit] ?? 0) : 0;
          if (trialDays && Platform.OS === 'ios') {
            // Someone who already used the trial must not be promised another one.
            const id = yearly.product.identifier;
            const res = await Purchases.checkTrialOrIntroductoryPriceEligibility([id]).catch(() => null);
            if (res?.[id]?.status !== 2) trialDays = 0; // 2 = eligible
          }
          const week = yearly.product.pricePerWeekString;
          next.push({
            id: 'yearly',
            title: 'Yearly',
            price: yearly.product.priceString,
            per: 'a year',
            note: week ? `Works out at ${week} a week` : 'Billed once a year',
            trialDays,
            pkg: yearly,
          });
        }
        if (weekly) {
          next.push({ id: 'weekly', title: 'Weekly', price: weekly.product.priceString, per: 'a week', note: 'Billed every week', trialDays: 0, pkg: weekly });
        }
        if (cancelled) return;
        setPlans(next);
        setState(next.length ? 'ready' : 'failed');
      } catch {
        if (!cancelled) setState('failed');
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [attempt]);

  const reload = useCallback(() => {
    if (!apiKey()) return;
    setState('loading');
    setAttempt((n) => n + 1);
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
      const { PURCHASES_ERROR_CODE } = await import('react-native-purchases');
      if ((e as { code?: string } | null)?.code === PURCHASES_ERROR_CODE.PURCHASE_CANCELLED_ERROR) return 'cancelled' as const;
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

  return <Ctx.Provider value={{ isPro, plans, state, reload, buy, restore }}>{children}</Ctx.Provider>;
}

export function usePro() {
  const s = useContext(Ctx);
  if (!s) throw new Error('ProProvider missing');
  return s;
}
