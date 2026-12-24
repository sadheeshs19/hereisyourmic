import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { Platform } from 'react-native';
import Purchases, { INTRO_ELIGIBILITY_STATUS, type CustomerInfo, type PurchasesPackage } from 'react-native-purchases';
import { useStore } from './store';

// RevenueCat: entitlement "premium", current offering with weekly, monthly and annual packages.
// Prices and free weeks always come from the store. Keys come from the build environment.
const ENTITLEMENT = 'premium';
const IOS_KEY = process.env.EXPO_PUBLIC_REVENUECAT_IOS_KEY ?? '';
const ANDROID_KEY = process.env.EXPO_PUBLIC_REVENUECAT_ANDROID_KEY ?? '';
// Only preview builds and local development may unlock Premium without a store.
const TEST_UNLOCK = __DEV__ || process.env.EXPO_PUBLIC_TEST_UNLOCK === '1';

export type PlanId = 'yearly' | 'monthly' | 'weekly';
export type Plan = {
  id: PlanId;
  title: string;
  period: 'year' | 'month' | 'week';
  price: string; // what is charged, as the store formats it
  amount: number;
  perMonth: string; // '' when the store doesn't give one
  trialDays: number; // 0 unless this person can really get the free week
  pkg?: PurchasesPackage;
};

// US prices from App Store Connect, for test builds with no store connected.
// A build with a store never shows these: if store prices don't load, the paywall says so.
const TEST_PLANS: Plan[] = [
  { id: 'yearly', title: 'Yearly', period: 'year', price: '$39.99', amount: 39.99, perMonth: '$3.33', trialDays: 7 },
  { id: 'monthly', title: 'Monthly', period: 'month', price: '$7.99', amount: 7.99, perMonth: '', trialDays: 7 },
  { id: 'weekly', title: 'Weekly', period: 'week', price: '$2.99', amount: 2.99, perMonth: '', trialDays: 0 },
];

export type BuyResult = 'ok' | 'cancelled' | 'pending' | 'failed';
export type RestoreResult = 'ok' | 'none' | 'failed';
type PlansState = 'loading' | 'ready' | 'error';

type PurchaseState = {
  testBuild: boolean;
  isPremium: boolean;
  plans: Plan[];
  plansState: PlansState;
  reloadPlans: () => void;
  buy: (plan: Plan) => Promise<BuyResult>;
  restore: () => Promise<RestoreResult>;
};

const PurchaseContext = createContext<PurchaseState | null>(null);

function hasPremium(info: CustomerInfo | null) {
  return Boolean(info?.entitlements.active[ENTITLEMENT]);
}

const UNIT_DAYS: Record<string, number> = { DAY: 1, WEEK: 7, MONTH: 30, YEAR: 365 };
const KINDS = [
  { type: 'ANNUAL', id: 'yearly', title: 'Yearly', period: 'year' },
  { type: 'MONTHLY', id: 'monthly', title: 'Monthly', period: 'month' },
  { type: 'WEEKLY', id: 'weekly', title: 'Weekly', period: 'week' },
] as const;

async function toPlans(pkgs: PurchasesPackage[]): Promise<Plan[]> {
  const found = KINDS.flatMap((k) => {
    const pkg = pkgs.find((p) => p.packageType === k.type);
    return pkg ? [{ ...k, pkg }] : [];
  });
  // Apple gives one free week per person per subscription group. Never promise it to
  // someone who has already used it.
  let canTry = (_id: string) => true;
  if (Platform.OS === 'ios') {
    try {
      const e = await Purchases.checkTrialOrIntroductoryPriceEligibility(found.map((f) => f.pkg.product.identifier));
      canTry = (id) => e[id]?.status === INTRO_ELIGIBILITY_STATUS.INTRO_ELIGIBILITY_STATUS_ELIGIBLE;
    } catch {
      canTry = () => false;
    }
  }
  return found.map(({ id, title, period, pkg }) => {
    const pr = pkg.product;
    const intro = pr.introPrice;
    const free = intro && intro.price === 0 && canTry(pr.identifier);
    return {
      id,
      title,
      period,
      price: pr.priceString,
      amount: pr.price,
      perMonth: id === 'yearly' ? pr.pricePerMonthString ?? '' : '',
      trialDays: free ? intro.periodNumberOfUnits * (UNIT_DAYS[intro.periodUnit] ?? 1) : 0,
      pkg,
    };
  });
}

/** How much less a year costs than twelve months, in whole percent, worked out from the prices on screen. */
export function yearlySaving(plans: Plan[]) {
  const y = plans.find((p) => p.id === 'yearly');
  const m = plans.find((p) => p.id === 'monthly');
  if (!y || !m || !m.amount) return 0;
  return Math.max(0, Math.floor((1 - y.amount / (m.amount * 12)) * 100));
}

let started = false;

export function PurchaseProvider({ children }: { children: ReactNode }) {
  const { s, update } = useStore();
  const apiKey = Platform.OS === 'ios' ? IOS_KEY : Platform.OS === 'android' ? ANDROID_KEY : '';
  const configured = apiKey.length > 0;
  const testBuild = !configured && TEST_UNLOCK;
  const [paid, setPaid] = useState(false);
  const [plans, setPlans] = useState<Plan[]>(testBuild ? TEST_PLANS : []);
  const [plansState, setPlansState] = useState<PlansState>(testBuild ? 'ready' : configured ? 'loading' : 'error');

  const reloadPlans = useCallback(() => {
    if (!configured) return;
    setPlansState('loading');
    Purchases.getOfferings()
      .then((o) => toPlans(o.current?.availablePackages ?? []))
      .then((p) => {
        setPlans(p);
        setPlansState(p.length ? 'ready' : 'error');
      })
      .catch(() => setPlansState('error'));
  }, [configured]);

  useEffect(() => {
    if (!configured) return;
    if (!started) {
      started = true;
      Purchases.configure({ apiKey });
    }
    const listener = (info: CustomerInfo) => setPaid(hasPremium(info));
    Purchases.addCustomerInfoUpdateListener(listener);
    Purchases.getCustomerInfo().then(listener).catch(() => {});
    reloadPlans();
    return () => {
      Purchases.removeCustomerInfoUpdateListener(listener);
    };
  }, [apiKey, configured, reloadPlans]);

  const buy = useCallback(
    async (plan: Plan): Promise<BuyResult> => {
      if (testBuild) {
        update({ testPremium: true });
        return 'ok';
      }
      if (!plan.pkg) return 'failed';
      try {
        const { customerInfo } = await Purchases.purchasePackage(plan.pkg);
        const ok = hasPremium(customerInfo);
        setPaid(ok);
        return ok ? 'ok' : 'failed';
      } catch (e) {
        const err = e as { userCancelled?: boolean | null; code?: string };
        if (err.userCancelled) return 'cancelled';
        // "Ask to Buy": a parent or bank still has to approve it.
        if (err.code === Purchases.PURCHASES_ERROR_CODE.PAYMENT_PENDING_ERROR) return 'pending';
        return 'failed';
      }
    },
    [testBuild, update],
  );

  const restore = useCallback(async (): Promise<RestoreResult> => {
    if (testBuild) return s.testPremium ? 'ok' : 'none';
    if (!configured) return 'failed';
    try {
      const ok = hasPremium(await Purchases.restorePurchases());
      setPaid(ok);
      return ok ? 'ok' : 'none';
    } catch {
      return 'failed';
    }
  }, [configured, testBuild, s.testPremium]);

  const isPremium = configured ? paid : testBuild && s.testPremium;
  const value = useMemo(
    () => ({ testBuild, isPremium, plans, plansState, reloadPlans, buy, restore }),
    [testBuild, isPremium, plans, plansState, reloadPlans, buy, restore],
  );
  return <PurchaseContext.Provider value={value}>{children}</PurchaseContext.Provider>;
}

export function usePurchases() {
  const p = useContext(PurchaseContext);
  if (!p) throw new Error('usePurchases outside PurchaseProvider');
  return p;
}

export const RESTORE_MESSAGE: Record<RestoreResult, [string, string]> = {
  ok: ['Premium restored', 'Welcome back.'],
  none: ['Nothing to restore', 'We could not find an active subscription for this account.'],
  failed: ['Could not reach the store', 'Check your connection and try again.'],
};
