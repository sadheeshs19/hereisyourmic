import AsyncStorage from '@react-native-async-storage/async-storage';
import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { Platform } from 'react-native';
import Purchases, { INTRO_ELIGIBILITY_STATUS, PURCHASES_ERROR_CODE, type CustomerInfo, type PurchasesPackage } from 'react-native-purchases';

// RevenueCat: entitlement "premium", current offering with a $rc_annual and a $rc_weekly package.
// The key comes from the EAS environment. Prices are never written in the app: every price
// on screen is the localized string the App Store returns, so it always matches App Store Connect.
const KEY = process.env.EXPO_PUBLIC_RC_IOS_KEY ?? '';
const ENTITLEMENT = 'premium';

export type Plan = { id: 'yearly' | 'weekly'; price: string; perWeek: string | null; trialDays: number; pkg: PurchasesPackage | null };
export type Outcome = { kind: 'done' } | { kind: 'cancelled' } | { kind: 'pending' } | { kind: 'failed'; message: string };
type Ctx = {
  isPremium: boolean;
  /** Only in builds with no RevenueCat key: lets a tester look at Premium. Null in a real build. */
  preview: ((on: boolean) => void) | null;
  status: 'loading' | 'ready' | 'unavailable';
  plans: Plan[];
  reload: () => void;
  buy: (p: Plan) => Promise<Outcome>;
  restore: () => Promise<'restored' | 'none' | 'failed'>;
};
const C = createContext<Ctx | null>(null);
const active = (i: CustomerInfo) => Boolean(i.entitlements.active[ENTITLEMENT]);
const DAYS: Record<string, number> = { DAY: 1, WEEK: 7, MONTH: 30, YEAR: 365 };

// Layout testing on a development server only. Never compiled into a release build.
const DEMO: Plan[] | null =
  __DEV__ && process.env.EXPO_PUBLIC_DEMO_STORE === '1'
    ? [
        { id: 'yearly', price: 'DEMO YEAR', perWeek: null, trialDays: 7, pkg: null },
        { id: 'weekly', price: 'DEMO WEEK', perWeek: null, trialDays: 0, pkg: null },
      ]
    : null;

// A production build cannot be made without the key (scripts/check-build-env.mjs), so this never reaches the store.
const PREVIEW = KEY.length === 0;
const PREVIEW_KEY = 'twopad.preview';

let configured = false;

async function loadPlans(): Promise<Plan[]> {
  const pkgs = (await Purchases.getOfferings()).current?.availablePackages ?? [];
  const annual = pkgs.find((p) => p.packageType === 'ANNUAL');
  const weekly = pkgs.find((p) => p.packageType === 'WEEKLY');
  const ids = [annual, weekly].flatMap((p) => (p ? [p.product.identifier] : []));
  const elig = ids.length ? await Purchases.checkTrialOrIntroductoryPriceEligibility(ids).catch(() => null) : null;
  const trial = (p: PurchasesPackage) => {
    const intro = p.product.introPrice;
    const st = elig?.[p.product.identifier]?.status;
    // Offer the trial only when Apple says this person can have it.
    if (!intro || intro.price !== 0 || st !== INTRO_ELIGIBILITY_STATUS.INTRO_ELIGIBILITY_STATUS_ELIGIBLE) return 0;
    return intro.periodNumberOfUnits * (DAYS[intro.periodUnit] ?? 0) * (intro.cycles || 1);
  };
  const out: Plan[] = [];
  if (annual) out.push({ id: 'yearly', price: annual.product.priceString, perWeek: annual.product.pricePerWeekString ?? null, trialDays: trial(annual), pkg: annual });
  if (weekly) out.push({ id: 'weekly', price: weekly.product.priceString, perWeek: null, trialDays: trial(weekly), pkg: weekly });
  return out;
}

export function PurchaseProvider({ children }: { children: ReactNode }) {
  const enabled = Platform.OS === 'ios' && KEY.length > 0;
  const [isPremium, setPremium] = useState(false);
  const [plans, setPlans] = useState<Plan[]>(DEMO ?? []);
  const [status, setStatus] = useState<Ctx['status']>(DEMO ? 'ready' : enabled ? 'loading' : 'unavailable');

  const reload = useCallback(() => {
    if (!enabled) return;
    setStatus('loading');
    loadPlans()
      .then((p) => {
        setPlans(p);
        setStatus(p.length ? 'ready' : 'unavailable');
      })
      .catch(() => setStatus('unavailable'));
  }, [enabled]);

  useEffect(() => {
    if (PREVIEW) AsyncStorage.getItem(PREVIEW_KEY).then((v) => setPremium(v === '1')).catch(() => {});
  }, []);
  const preview = useMemo(() => (PREVIEW ? (on: boolean) => { setPremium(on); AsyncStorage.setItem(PREVIEW_KEY, on ? '1' : '0').catch(() => {}); } : null), []);

  useEffect(() => {
    if (!enabled) return;
    if (!configured) {
      Purchases.configure({ apiKey: KEY });
      configured = true;
    }
    const on = (i: CustomerInfo) => setPremium(active(i));
    Purchases.addCustomerInfoUpdateListener(on);
    Purchases.getCustomerInfo().then(on).catch(() => {});
    // eslint-disable-next-line react-hooks/set-state-in-effect
    reload();
    return () => {
      Purchases.removeCustomerInfoUpdateListener(on);
    };
  }, [enabled, reload]);

  const buy = useCallback(async (p: Plan): Promise<Outcome> => {
    if (!p.pkg) return { kind: 'failed', message: 'The App Store is not connected in this build.' };
    try {
      const { customerInfo } = await Purchases.purchasePackage(p.pkg);
      setPremium(active(customerInfo));
      return active(customerInfo) ? { kind: 'done' } : { kind: 'failed', message: 'The purchase went through but Premium is not active yet. Tap Restore purchases in a moment.' };
    } catch (e) {
      const err = e as { code?: string; message?: string };
      if (err.code === PURCHASES_ERROR_CODE.PURCHASE_CANCELLED_ERROR) return { kind: 'cancelled' };
      if (err.code === PURCHASES_ERROR_CODE.PAYMENT_PENDING_ERROR) return { kind: 'pending' };
      return { kind: 'failed', message: err.message ?? 'The App Store could not complete the purchase.' };
    }
  }, []);

  const restore = useCallback(async () => {
    if (!enabled) return 'failed' as const;
    try {
      const i = await Purchases.restorePurchases();
      setPremium(active(i));
      return active(i) ? ('restored' as const) : ('none' as const);
    } catch {
      return 'failed' as const;
    }
  }, [enabled]);

  const value = useMemo(() => ({ isPremium, preview, status, plans, reload, buy, restore }), [isPremium, preview, status, plans, reload, buy, restore]);
  return <C.Provider value={value}>{children}</C.Provider>;
}
export function usePurchases() {
  const v = useContext(C);
  if (!v) throw new Error('usePurchases outside PurchaseProvider');
  return v;
}
