import AsyncStorage from '@react-native-async-storage/async-storage';
import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { Alert, Platform } from 'react-native';
import Purchases, { CustomerInfo, INTRO_ELIGIBILITY_STATUS, PurchasesPackage } from 'react-native-purchases';

// The RevenueCat public SDK key comes from the EAS build environment (EXPO_PUBLIC_RC_IOS_KEY).
// Prices are never written in the app. The paywall shows only what the App Store returns, so it
// always matches App Store Connect; if prices cannot load, it says so and offers a retry.
const RC_KEY = Platform.OS === 'ios' ? process.env.EXPO_PUBLIC_RC_IOS_KEY : undefined;
const TEST_UNLOCK = process.env.EXPO_PUBLIC_TEST_UNLOCK === '1';
export const ENTITLEMENT = 'pro';
const K_TEST = 'poselle.testPro';

export type Plan = { id: 'annual' | 'weekly'; title: string; price: string; period: string; trial?: string; pkg: PurchasesPackage };
export type StoreState = 'loading' | 'ready' | 'unavailable';

type Ctx = {
  isPro: boolean;
  testMode: boolean;
  state: StoreState;
  plans: Plan[];
  load: () => Promise<void>;
  purchase: (p: Plan) => Promise<boolean>;
  restore: () => Promise<boolean>;
  setTestPro: (on: boolean) => void;
};
const ProCtx = createContext<Ctx | null>(null);
const hasPro = (ci: CustomerInfo) => !!ci.entitlements.active[ENTITLEMENT];

let configured = false;
function configure() {
  if (configured || !RC_KEY) return configured;
  try {
    Purchases.configure({ apiKey: RC_KEY });
    configured = true;
  } catch {}
  return configured;
}

/** "3 days", "1 week": the trial length exactly as the store has it. */
function trialLength(pkg: PurchasesPackage) {
  const i = pkg.product.introPrice;
  if (!i || i.price !== 0) return undefined;
  const count = i.periodNumberOfUnits * (i.cycles || 1);
  return `${count} ${i.periodUnit.toLowerCase()}${count === 1 ? '' : 's'}`;
}

export function ProProvider({ children }: { children: React.ReactNode }) {
  const [isPro, setIsPro] = useState(false);
  const [plans, setPlans] = useState<Plan[]>([]);
  const [state, setState] = useState<StoreState>('loading');
  const testMode = TEST_UNLOCK && !RC_KEY;

  const load = useCallback(async () => {
    if (!configure()) return setState('unavailable');
    setState('loading');
    try {
      const cur = (await Purchases.getOfferings()).current;
      const pkgs = [cur?.annual, cur?.weekly].filter((p): p is PurchasesPackage => !!p);
      if (!pkgs.length) return setState('unavailable');
      // Only promise a trial to someone Apple says can still have one.
      const can = await Purchases.checkTrialOrIntroductoryPriceEligibility(pkgs.map(p => p.product.identifier)).catch(() => null);
      setPlans(
        pkgs.map(pkg => {
          const annual = pkg === cur?.annual;
          const ok = can?.[pkg.product.identifier]?.status === INTRO_ELIGIBILITY_STATUS.INTRO_ELIGIBILITY_STATUS_ELIGIBLE;
          return {
            id: annual ? 'annual' : 'weekly',
            title: annual ? 'Yearly' : 'Weekly',
            price: pkg.product.priceString,
            period: annual ? 'year' : 'week',
            trial: ok ? trialLength(pkg) : undefined,
            pkg,
          };
        }),
      );
      setState('ready');
    } catch {
      setState('unavailable');
    }
  }, []);

  useEffect(() => {
    if (testMode) AsyncStorage.getItem(K_TEST).then(v => setIsPro(v === '1')).catch(() => {});
    if (!configure()) {
      setState('unavailable');
      return;
    }
    const listener = (ci: CustomerInfo) => setIsPro(hasPro(ci));
    Purchases.addCustomerInfoUpdateListener(listener);
    Purchases.getCustomerInfo().then(listener).catch(() => {});
    load();
    return () => {
      Purchases.removeCustomerInfoUpdateListener(listener);
    };
  }, [load, testMode]);

  const purchase = useCallback(async (p: Plan) => {
    try {
      const { customerInfo } = await Purchases.purchasePackage(p.pkg);
      const ok = hasPro(customerInfo);
      setIsPro(ok);
      if (!ok) Alert.alert('Purchase is pending', 'Pro turns on as soon as the App Store confirms it.');
      return ok;
    } catch (e: any) {
      if (!e?.userCancelled) Alert.alert('Purchase did not go through', e?.message ?? 'You were not charged by Poselle. Try again.');
      return false;
    }
  }, []);

  const restore = useCallback(async () => {
    if (!configure()) {
      Alert.alert('The App Store is not reachable', 'Check your connection and try again.');
      return false;
    }
    try {
      const ok = hasPro(await Purchases.restorePurchases());
      setIsPro(ok);
      Alert.alert(ok ? 'Poselle Pro is on' : 'No active subscription found', ok ? 'Every pose is unlocked.' : 'Sign in with the Apple Account that bought Poselle Pro, then restore again.');
      return ok;
    } catch (e: any) {
      Alert.alert('Restore did not finish', e?.message ?? 'Check your connection and try again.');
      return false;
    }
  }, []);

  const setTestPro = useCallback(
    (on: boolean) => {
      if (!testMode) return;
      AsyncStorage.setItem(K_TEST, on ? '1' : '0').catch(() => {});
      setIsPro(on);
    },
    [testMode],
  );

  const value = useMemo(
    () => ({ isPro, testMode, state, plans, load, purchase, restore, setTestPro }),
    [isPro, testMode, state, plans, load, purchase, restore, setTestPro],
  );
  return <ProCtx.Provider value={value}>{children}</ProCtx.Provider>;
}

export function usePro() {
  const c = useContext(ProCtx);
  if (!c) throw new Error('ProProvider missing');
  return c;
}
