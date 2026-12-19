import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { Platform } from 'react-native';
import Purchases, { type CustomerInfo, type PurchasesPackage } from 'react-native-purchases';
import { useStore } from './store';

// RevenueCat setup (not created yet; waits for the go-ahead):
// entitlement "premium", current offering with a yearly package (3-day free trial)
// and a weekly package. Keys come from the build environment.
const ENTITLEMENT = 'premium';
const IOS_KEY = process.env.EXPO_PUBLIC_REVENUECAT_IOS_KEY ?? '';
const ANDROID_KEY = process.env.EXPO_PUBLIC_REVENUECAT_ANDROID_KEY ?? '';

export type Plan = {
  id: 'yearly' | 'weekly';
  title: string;
  price: string;
  perWeek: string;
  trialDays: number;
  pkg?: PurchasesPackage;
};

// Shown only until the store prices load, and in test builds with no store connected.
const FALLBACK: Plan[] = [
  { id: 'yearly', title: 'Yearly', price: '$29.99 a year', perWeek: '$0.58 a week', trialDays: 3 },
  { id: 'weekly', title: 'Weekly', price: '$3.99 a week', perWeek: '$3.99 a week', trialDays: 0 },
];

type PurchaseState = {
  configured: boolean;
  isPremium: boolean;
  plans: Plan[];
  buy: (plan: Plan) => Promise<boolean>;
  restore: () => Promise<boolean>;
};

const PurchaseContext = createContext<PurchaseState | null>(null);

function hasPremium(info: CustomerInfo | null) {
  return Boolean(info?.entitlements.active[ENTITLEMENT]);
}

function toPlans(pkgs: PurchasesPackage[]): Plan[] {
  const out: Plan[] = [];
  const yearly = pkgs.find((p) => p.packageType === 'ANNUAL');
  const weekly = pkgs.find((p) => p.packageType === 'WEEKLY');
  if (yearly) {
    const pr = yearly.product;
    const trial = pr.introPrice && pr.introPrice.price === 0 ? pr.introPrice.periodNumberOfUnits * (pr.introPrice.periodUnit === 'WEEK' ? 7 : 1) : 0;
    out.push({
      id: 'yearly',
      title: 'Yearly',
      price: `${pr.priceString} a year`,
      perWeek: pr.pricePerWeekString ? `${pr.pricePerWeekString} a week` : '',
      trialDays: trial,
      pkg: yearly,
    });
  }
  if (weekly) {
    out.push({ id: 'weekly', title: 'Weekly', price: `${weekly.product.priceString} a week`, perWeek: `${weekly.product.priceString} a week`, trialDays: 0, pkg: weekly });
  }
  return out.length ? out : FALLBACK;
}

export function PurchaseProvider({ children }: { children: ReactNode }) {
  const { s, update } = useStore();
  const apiKey = Platform.OS === 'ios' ? IOS_KEY : Platform.OS === 'android' ? ANDROID_KEY : '';
  const configured = apiKey.length > 0;
  const [paid, setPaid] = useState(false);
  const [plans, setPlans] = useState<Plan[]>(FALLBACK);

  useEffect(() => {
    if (!configured) return;
    Purchases.configure({ apiKey });
    const listener = (info: CustomerInfo) => setPaid(hasPremium(info));
    Purchases.addCustomerInfoUpdateListener(listener);
    Purchases.getCustomerInfo().then(listener).catch(() => {});
    Purchases.getOfferings()
      .then((o) => setPlans(toPlans(o.current?.availablePackages ?? [])))
      .catch(() => {});
    return () => {
      Purchases.removeCustomerInfoUpdateListener(listener);
    };
  }, [apiKey, configured]);

  const buy = useCallback(
    async (plan: Plan) => {
      if (!configured) {
        // Test build with no store connected: unlock locally so every screen can be tried.
        update({ testPremium: true });
        return true;
      }
      if (!plan.pkg) return false;
      try {
        const { customerInfo } = await Purchases.purchasePackage(plan.pkg);
        const ok = hasPremium(customerInfo);
        setPaid(ok);
        return ok;
      } catch {
        return false;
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
  const value = useMemo(() => ({ configured, isPremium, plans, buy, restore }), [configured, isPremium, plans, buy, restore]);
  return <PurchaseContext.Provider value={value}>{children}</PurchaseContext.Provider>;
}

export function usePurchases() {
  const p = useContext(PurchaseContext);
  if (!p) throw new Error('usePurchases outside PurchaseProvider');
  return p;
}
