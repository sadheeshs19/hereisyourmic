import AsyncStorage from '@react-native-async-storage/async-storage';
import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { Alert, Platform } from 'react-native';
import Purchases, { CustomerInfo, INTRO_ELIGIBILITY_STATUS, PurchasesPackage } from 'react-native-purchases';

// RevenueCat public SDK keys come from the build's environment (eas.json).
// Prices come from the store. The fallback list below is shown only while the store
// cannot be reached (it cannot be bought from), and in test builds
// (EXPO_PUBLIC_TEST_UNLOCK=1), where Plus can be unlocked without paying.
const RC_KEY = Platform.select({
  ios: process.env.EXPO_PUBLIC_RC_IOS_KEY,
  android: process.env.EXPO_PUBLIC_RC_ANDROID_KEY,
  default: undefined,
});
const TEST_UNLOCK = process.env.EXPO_PUBLIC_TEST_UNLOCK === '1';
export const ENTITLEMENT = 'pro';
const K_TEST = 'wagling.testPro';

export type Plan = {
  id: 'annual' | 'monthly' | 'weekly';
  title: string;
  price: string;
  perWeek?: string;
  trial?: string; // e.g. "7 days", only when this Apple ID can still use it
  pkg?: PurchasesPackage;
};

// US prices. No trials here: only the store knows who can still get one.
const FALLBACK_PLANS: Plan[] = [
  { id: 'annual', title: 'Yearly', price: '$49.99 / year', perWeek: '$0.96 / week' },
  { id: 'monthly', title: 'Monthly', price: '$9.99 / month' },
  { id: 'weekly', title: 'Weekly', price: '$4.99 / week' },
];

export type PlansState = 'loading' | 'ready' | 'error';

type Ctx = {
  isPro: boolean;
  storeLive: boolean;
  testMode: boolean;
  plans: Plan[];
  plansState: PlansState;
  reloadPlans: () => void;
  purchase: (p: Plan) => Promise<boolean>;
  restore: () => Promise<boolean>;
};

const ProCtx = createContext<Ctx | null>(null);

function hasPro(ci: CustomerInfo | null) {
  return !!ci?.entitlements.active[ENTITLEMENT];
}

function weekly(pkg: PurchasesPackage): string | undefined {
  const p = pkg.product;
  if (pkg.packageType !== 'ANNUAL' || !p.price) return undefined;
  const per = p.price / 52;
  try {
    return new Intl.NumberFormat(undefined, { style: 'currency', currency: p.currencyCode }).format(per) + ' / week';
  } catch {
    return undefined;
  }
}

function trialLength(pkg: PurchasesPackage): string | undefined {
  const intro = pkg.product.introPrice;
  if (!intro || intro.price !== 0) return undefined;
  const week = intro.periodUnit === 'WEEK';
  const n = intro.periodNumberOfUnits * (intro.cycles || 1) * (week ? 7 : 1);
  const unit = week ? 'day' : intro.periodUnit.toLowerCase();
  return `${n} ${unit}${n === 1 ? '' : 's'}`;
}

async function loadPlans(): Promise<Plan[]> {
  const cur = (await Purchases.getOfferings()).current;
  const found: { id: Plan['id']; title: string; per: string; pkg: PurchasesPackage }[] = [];
  if (cur?.annual) found.push({ id: 'annual', title: 'Yearly', per: 'year', pkg: cur.annual });
  if (cur?.monthly) found.push({ id: 'monthly', title: 'Monthly', per: 'month', pkg: cur.monthly });
  if (cur?.weekly) found.push({ id: 'weekly', title: 'Weekly', per: 'week', pkg: cur.weekly });

  // Only offer a free trial to people the store will actually give one to.
  let canTrial = (_productId: string) => true;
  if (Platform.OS === 'ios' && found.length) {
    const el = await Purchases.checkTrialOrIntroductoryPriceEligibility(found.map(f => f.pkg.product.identifier)).catch(() => null);
    canTrial = id => el?.[id]?.status === INTRO_ELIGIBILITY_STATUS.INTRO_ELIGIBILITY_STATUS_ELIGIBLE;
  }

  return found.map(({ id, title, per, pkg }) => ({
    id,
    title,
    price: `${pkg.product.priceString} / ${per}`,
    perWeek: weekly(pkg),
    trial: canTrial(pkg.product.identifier) ? trialLength(pkg) : undefined,
    pkg,
  }));
}

export function ProProvider({ children }: { children: React.ReactNode }) {
  const [isPro, setIsPro] = useState(false);
  const [plans, setPlans] = useState<Plan[]>(FALLBACK_PLANS);
  const [plansState, setPlansState] = useState<PlansState>(RC_KEY ? 'loading' : TEST_UNLOCK ? 'ready' : 'error');
  const storeLive = !!RC_KEY;

  const reloadPlans = useCallback(() => {
    if (!RC_KEY) return;
    setPlansState('loading');
    loadPlans()
      .then(p => {
        setPlans(p.length ? p : FALLBACK_PLANS);
        setPlansState(p.length ? 'ready' : 'error');
      })
      .catch(() => setPlansState('error'));
  }, []);

  useEffect(() => {
    if (!RC_KEY) {
      AsyncStorage.getItem(K_TEST).then(v => setIsPro(TEST_UNLOCK && v === '1'));
      return;
    }
    try {
      Purchases.configure({ apiKey: RC_KEY });
    } catch {
      setPlansState('error');
      return;
    }
    const listener = (ci: CustomerInfo) => setIsPro(hasPro(ci));
    Purchases.addCustomerInfoUpdateListener(listener);
    Purchases.getCustomerInfo().then(ci => setIsPro(hasPro(ci))).catch(() => {});
    reloadPlans();
    return () => {
      Purchases.removeCustomerInfoUpdateListener(listener);
    };
  }, [reloadPlans]);

  const purchase = useCallback(async (p: Plan) => {
    if (!storeLive || !p.pkg) {
      if (TEST_UNLOCK) {
        await AsyncStorage.setItem(K_TEST, '1');
        setIsPro(true);
        return true;
      }
      Alert.alert('Plans could not load', 'Check your connection and try again.');
      return false;
    }
    try {
      const { customerInfo } = await Purchases.purchasePackage(p.pkg);
      const ok = hasPro(customerInfo);
      setIsPro(ok);
      return ok;
    } catch (e: any) {
      if (!e?.userCancelled) Alert.alert('Purchase did not go through', e?.message ?? 'Please try again.');
      return false;
    }
  }, [storeLive]);

  const restore = useCallback(async () => {
    if (!storeLive) {
      if (TEST_UNLOCK) {
        await AsyncStorage.removeItem(K_TEST);
        setIsPro(false);
        Alert.alert('Test mode', 'Plus has been switched off on this phone.');
      } else {
        Alert.alert('Restore failed', 'The store could not be reached. Please try again later.');
      }
      return false;
    }
    try {
      const ci = await Purchases.restorePurchases();
      const ok = hasPro(ci);
      setIsPro(ok);
      Alert.alert(ok ? 'Welcome back' : 'No purchase found', ok ? 'Wagling Plus is active again.' : 'We could not find an active Wagling Plus subscription on this account.');
      return ok;
    } catch (e: any) {
      Alert.alert('Restore failed', e?.message ?? 'Please try again.');
      return false;
    }
  }, [storeLive]);

  const value = useMemo(
    () => ({ isPro, storeLive, testMode: !storeLive && TEST_UNLOCK, plans, plansState, reloadPlans, purchase, restore }),
    [isPro, storeLive, plans, plansState, reloadPlans, purchase, restore],
  );
  return <ProCtx.Provider value={value}>{children}</ProCtx.Provider>;
}

export function usePro() {
  const c = useContext(ProCtx);
  if (!c) throw new Error('ProProvider missing');
  return c;
}
