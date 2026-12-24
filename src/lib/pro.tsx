import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { Alert, Platform } from 'react-native';
import Purchases, { CustomerInfo, INTRO_ELIGIBILITY_STATUS, PurchasesPackage } from 'react-native-purchases';

// Prices, billing periods and the trial all come from the App Store. Nothing is typed in here,
// so the paywall can't disagree with App Store Connect. If they don't load, we say so.
const RC_KEY = Platform.OS === 'ios' ? process.env.EXPO_PUBLIC_RC_IOS_KEY : undefined;
const ENTITLEMENT = 'pro';

export type Plan = { id: 'annual' | 'weekly'; title: string; price: string; period: string; trial?: string; pkg: PurchasesPackage };
type Status = 'loading' | 'ready' | 'unavailable';
type Ctx = { isPro: boolean; status: Status; plans: Plan[]; reload: () => void; purchase: (p: Plan) => Promise<boolean>; restore: () => Promise<boolean> };
const ProCtx = createContext<Ctx | null>(null);
const has = (ci: CustomerInfo) => !!ci.entitlements.active[ENTITLEMENT];

const UNIT: Record<string, string> = { D: 'day', W: 'week', M: 'month', Y: 'year' };
// 'P1Y' -> 'year', 'P3M' -> '3 months'
function periodText(iso: string | null | undefined, fallback: string) {
  const m = /^P(\d+)([DWMY])$/.exec(iso ?? '');
  if (!m) return fallback;
  return m[1] === '1' ? UNIT[m[2]] : `${m[1]} ${UNIT[m[2]]}s`;
}

async function loadPlans(): Promise<Plan[]> {
  const cur = (await Purchases.getOfferings()).current;
  const found = [
    { id: 'annual' as const, title: 'Yearly', fallback: 'year', pkg: cur?.annual },
    { id: 'weekly' as const, title: 'Weekly', fallback: 'week', pkg: cur?.weekly },
  ].filter((x): x is typeof x & { pkg: PurchasesPackage } => !!x.pkg);
  if (!found.length) return [];
  // Someone who already had a trial must not be promised another one.
  const elig = await Purchases.checkTrialOrIntroductoryPriceEligibility(found.map(x => x.pkg.product.identifier)).catch(() => ({}) as Record<string, any>);
  return found.map(({ id, title, fallback, pkg }) => {
    const intro = pkg.product.introPrice;
    const ok = elig[pkg.product.identifier]?.status === INTRO_ELIGIBILITY_STATUS.INTRO_ELIGIBILITY_STATUS_ELIGIBLE;
    const n = intro?.periodNumberOfUnits ?? 0;
    const trial = ok && intro && intro.price === 0 ? `${n} ${intro.periodUnit.toLowerCase()}${n === 1 ? '' : 's'}` : undefined;
    return { id, title, price: pkg.product.priceString, period: periodText(pkg.product.subscriptionPeriod, fallback), trial, pkg };
  });
}

export function ProProvider({ uid, children }: { uid: string; children: React.ReactNode }) {
  const [isPro, setIsPro] = useState(false);
  const [plans, setPlans] = useState<Plan[]>([]);
  const [status, setStatus] = useState<Status>(RC_KEY ? 'loading' : 'unavailable');

  const reload = useCallback(() => {
    if (!RC_KEY) return;
    setStatus('loading');
    loadPlans()
      .then(p => {
        setPlans(p);
        setStatus(p.length ? 'ready' : 'unavailable');
      })
      .catch(() => setStatus('unavailable'));
  }, []);

  useEffect(() => {
    if (!RC_KEY || !uid) return;
    try {
      Purchases.configure({ apiKey: RC_KEY, appUserID: uid });
    } catch {
      setStatus('unavailable');
      return;
    }
    const listener = (ci: CustomerInfo) => setIsPro(has(ci));
    Purchases.addCustomerInfoUpdateListener(listener);
    Purchases.getCustomerInfo().then(listener).catch(() => {});
    reload();
    return () => {
      Purchases.removeCustomerInfoUpdateListener(listener);
    };
  }, [uid, reload]);

  const purchase = useCallback(async (p: Plan) => {
    try {
      const { customerInfo } = await Purchases.purchasePackage(p.pkg);
      const ok = has(customerInfo);
      setIsPro(ok);
      if (!ok) Alert.alert('Almost there', 'The purchase went through but Pro isn’t on yet. Tap Restore in a moment.');
      return ok;
    } catch (e: any) {
      if (!e?.userCancelled) Alert.alert('Purchase not completed', e?.message ?? 'Please try again.');
      return false;
    }
  }, []);

  const restore = useCallback(async () => {
    if (!RC_KEY) {
      Alert.alert('Not available', 'Purchases can’t be reached in this build.');
      return false;
    }
    try {
      const ok = has(await Purchases.restorePurchases());
      setIsPro(ok);
      Alert.alert(ok ? 'Pro is back' : 'Nothing to restore', ok ? 'Roomlark Pro is on again.' : 'We found no active Roomlark subscription on this Apple Account.');
      return ok;
    } catch (e: any) {
      Alert.alert('Couldn’t restore', e?.message ?? 'Please try again.');
      return false;
    }
  }, []);

  const value = useMemo(() => ({ isPro, status, plans, reload, purchase, restore }), [isPro, status, plans, reload, purchase, restore]);
  return <ProCtx.Provider value={value}>{children}</ProCtx.Provider>;
}

export function usePro() {
  const c = useContext(ProCtx);
  if (!c) throw new Error('ProProvider missing');
  return c;
}
