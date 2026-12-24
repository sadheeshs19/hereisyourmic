import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { Platform } from 'react-native';
import Purchases, { type CustomerInfo, type PurchasesPackage } from 'react-native-purchases';
import { useStore } from './store';

// RevenueCat: entitlement "plus", current offering "default" with $rc_annual and $rc_monthly.
// Both App Store products have a 1-week free trial. Keys come from the build environment.
const ENTITLEMENT = 'plus';
const IOS_KEY = process.env.EXPO_PUBLIC_REVENUECAT_IOS_KEY ?? '';
const ANDROID_KEY = process.env.EXPO_PUBLIC_REVENUECAT_ANDROID_KEY ?? '';

export type Plan = {
  id: 'yearly' | 'monthly';
  title: string;
  price: string; // the amount charged, exactly as the store formats it
  period: string; // 'year' or 'month'
  perMonth: string; // yearly only, a smaller helper next to the real price
  savePct: number; // yearly only, worked out from the two store prices
  trialDays: number; // 0 when this person can't have the trial
  pkg?: PurchasesPackage;
};

// Used only in test builds with no store connected. A store build never shows these:
// it waits for App Store or Google Play prices so the paywall can't disagree with them.
// Same numbers as App Store Connect (US) on 24 Dec 2026.
const TEST_PLANS: Plan[] = [
  { id: 'yearly', title: 'Yearly', price: '$49.99', period: 'year', perMonth: '$4.16', savePct: 58, trialDays: 7 },
  { id: 'monthly', title: 'Monthly', price: '$9.99', period: 'month', perMonth: '', savePct: 0, trialDays: 7 },
];

export type BuyResult = 'ok' | 'cancelled' | 'pending' | 'error';

type PurchaseState = {
  configured: boolean;
  isPremium: boolean;
  plans: Plan[]; // empty until the store answers
  plansFailed: boolean;
  loadPlans: () => void;
  buy: (plan: Plan) => Promise<BuyResult>;
  restore: () => Promise<boolean>;
};

const PurchaseContext = createContext<PurchaseState | null>(null);

function hasPremium(info: CustomerInfo | null) {
  return Boolean(info?.entitlements.active[ENTITLEMENT]);
}

function trialDays(pkg: PurchasesPackage) {
  const intro = pkg.product.introPrice;
  if (!intro || intro.price !== 0) return 0;
  const per = intro.periodUnit === 'WEEK' ? 7 : intro.periodUnit === 'MONTH' ? 30 : 1;
  return intro.periodNumberOfUnits * per;
}

function toPlans(pkgs: PurchasesPackage[], canTrial: (productId: string) => boolean): Plan[] {
  const yearly = pkgs.find((p) => p.packageType === 'ANNUAL');
  const monthly = pkgs.find((p) => p.packageType === 'MONTHLY');
  const out: Plan[] = [];
  const trial = (p: PurchasesPackage) => (canTrial(p.product.identifier) ? trialDays(p) : 0);
  if (yearly) {
    const y = yearly.product;
    const save = monthly && monthly.product.price > 0 ? Math.floor((1 - y.price / (monthly.product.price * 12)) * 100) : 0;
    out.push({ id: 'yearly', title: 'Yearly', price: y.priceString, period: 'year', perMonth: y.pricePerMonthString ?? '', savePct: Math.max(0, save), trialDays: trial(yearly), pkg: yearly });
  }
  if (monthly) {
    out.push({ id: 'monthly', title: 'Monthly', price: monthly.product.priceString, period: 'month', perMonth: '', savePct: 0, trialDays: trial(monthly), pkg: monthly });
  }
  return out;
}

// On iOS, someone who already used a trial must not be promised another one.
// Google Play only returns offers the person can have, so there is nothing to check there.
async function trialCheck(pkgs: PurchasesPackage[]): Promise<(id: string) => boolean> {
  if (Platform.OS !== 'ios') return () => true;
  try {
    const res = await Purchases.checkTrialOrIntroductoryPriceEligibility(pkgs.map((p) => p.product.identifier));
    return (id) => res[id]?.status === Purchases.INTRO_ELIGIBILITY_STATUS.INTRO_ELIGIBILITY_STATUS_ELIGIBLE;
  } catch {
    return () => false;
  }
}

export function PurchaseProvider({ children }: { children: ReactNode }) {
  const { s, update } = useStore();
  const apiKey = Platform.OS === 'ios' ? IOS_KEY : Platform.OS === 'android' ? ANDROID_KEY : '';
  const configured = apiKey.length > 0;
  const [paid, setPaid] = useState(false);
  const [plans, setPlans] = useState<Plan[]>(configured ? [] : TEST_PLANS);
  const [plansFailed, setPlansFailed] = useState(false);

  const loadPlans = useCallback(async () => {
    if (!configured) return;
    setPlansFailed(false);
    try {
      const pkgs = (await Purchases.getOfferings()).current?.availablePackages ?? [];
      const next = toPlans(pkgs, await trialCheck(pkgs));
      setPlans(next);
      setPlansFailed(next.length === 0);
    } catch {
      setPlansFailed(true);
    }
  }, [configured]);

  useEffect(() => {
    if (!configured) return;
    Purchases.configure({ apiKey });
    const listener = (info: CustomerInfo) => setPaid(hasPremium(info));
    Purchases.addCustomerInfoUpdateListener(listener);
    Purchases.getCustomerInfo().then(listener).catch(() => {});
    loadPlans();
    return () => {
      Purchases.removeCustomerInfoUpdateListener(listener);
    };
  }, [apiKey, configured, loadPlans]);

  const buy = useCallback(
    async (plan: Plan): Promise<BuyResult> => {
      if (!configured) {
        // Test build with no store connected: unlock on this phone so every screen can be tried.
        update({ testPremium: true });
        return 'ok';
      }
      if (!plan.pkg) return 'error';
      try {
        const { customerInfo } = await Purchases.purchasePackage(plan.pkg);
        const ok = hasPremium(customerInfo);
        setPaid(ok);
        return ok ? 'ok' : 'error';
      } catch (e) {
        const code = (e as { code?: string }).code;
        if (code === Purchases.PURCHASES_ERROR_CODE.PURCHASE_CANCELLED_ERROR) return 'cancelled';
        if (code === Purchases.PURCHASES_ERROR_CODE.PAYMENT_PENDING_ERROR) return 'pending';
        return 'error';
      }
    },
    [configured, update],
  );

  const restore = useCallback(async () => {
    if (!configured) return s.testPremium;
    try {
      const info = await Purchases.restorePurchases();
      const ok = hasPremium(info);
      setPaid(ok);
      return ok;
    } catch {
      return false;
    }
  }, [configured, s.testPremium]);

  const isPremium = configured ? paid : s.testPremium;
  const value = useMemo(() => ({ configured, isPremium, plans, plansFailed, loadPlans, buy, restore }), [configured, isPremium, plans, plansFailed, loadPlans, buy, restore]);
  return <PurchaseContext.Provider value={value}>{children}</PurchaseContext.Provider>;
}

export function usePurchases() {
  const p = useContext(PurchaseContext);
  if (!p) throw new Error('usePurchases outside PurchaseProvider');
  return p;
}
