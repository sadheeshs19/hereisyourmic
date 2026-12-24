import AsyncStorage from '@react-native-async-storage/async-storage';
import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { Alert, Platform } from 'react-native';
import Purchases, { CustomerInfo } from 'react-native-purchases';
import { loadPlans, Plan } from './plans';

export type { Plan } from './plans';

// RevenueCat public SDK keys come from the build's environment (eas.json / workflow).
// With no key, only a test build (EXPO_PUBLIC_TEST_UNLOCK=1) can unlock Plus, for trying the app.
const RC_KEY = Platform.select({
  ios: process.env.EXPO_PUBLIC_RC_IOS_KEY,
  android: process.env.EXPO_PUBLIC_RC_ANDROID_KEY,
  default: undefined,
});
const TEST_UNLOCK = process.env.EXPO_PUBLIC_TEST_UNLOCK === '1';
export const ENTITLEMENT = 'plus';
const K_TEST = 'sundew.testPlus';

// Prices on screen always come from the store, so they can't drift from App Store Connect.
// These sample plans appear only in test builds that have no store key, and the paywall labels them as samples.
const SAMPLE_PLANS: Plan[] = [
  { id: 'annual', title: 'Yearly', price: '$49.99', period: 'year', perMonth: '$4.17', saving: 58, trialDays: 7 },
  { id: 'monthly', title: 'Monthly', price: '$9.99', period: 'month' },
];

export type PlansStatus = 'loading' | 'ready' | 'error';

type Ctx = {
  isPro: boolean;
  storeLive: boolean;
  testMode: boolean;
  plans: Plan[];
  plansStatus: PlansStatus;
  reloadPlans: () => void;
  trialDays?: number;
  purchase: (p: Plan) => Promise<boolean>;
  restore: () => Promise<boolean>;
};

const ProCtx = createContext<Ctx | null>(null);

function hasPro(ci: CustomerInfo | null) {
  return !!ci?.entitlements.active[ENTITLEMENT];
}

export function ProProvider({ children }: { children: React.ReactNode }) {
  const [isPro, setIsPro] = useState(false);
  const storeLive = !!RC_KEY;
  const [plans, setPlans] = useState<Plan[]>(!storeLive && TEST_UNLOCK ? SAMPLE_PLANS : []);
  const [plansStatus, setPlansStatus] = useState<PlansStatus>(storeLive ? 'loading' : TEST_UNLOCK ? 'ready' : 'error');

  const reloadPlans = useCallback(() => {
    if (!storeLive) return;
    setPlansStatus('loading');
    loadPlans()
      .then(p => {
        setPlans(p);
        setPlansStatus(p.length ? 'ready' : 'error');
      })
      .catch(() => setPlansStatus('error'));
  }, [storeLive]);

  useEffect(() => {
    if (!RC_KEY) {
      AsyncStorage.getItem(K_TEST).then(v => setIsPro(TEST_UNLOCK && v === '1'));
      return;
    }
    try {
      Purchases.configure({ apiKey: RC_KEY });
    } catch {
      setPlansStatus('error');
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
      Alert.alert('Not available yet', 'Purchases turn on once the app is in the store.');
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
        Alert.alert('Nothing to restore', 'Purchases turn on once the app is in the store.');
      }
      return false;
    }
    try {
      const ci = await Purchases.restorePurchases();
      const ok = hasPro(ci);
      setIsPro(ok);
      Alert.alert(ok ? 'Welcome back' : 'No purchase found', ok ? 'Sundew Plus is active again.' : 'We could not find an active Sundew Plus subscription on this account.');
      return ok;
    } catch (e: any) {
      Alert.alert('Restore failed', e?.message ?? 'Please try again.');
      return false;
    }
  }, [storeLive]);

  const value = useMemo(
    () => ({
      isPro,
      storeLive,
      testMode: !storeLive && TEST_UNLOCK,
      plans,
      plansStatus,
      reloadPlans,
      trialDays: plans.find(p => p.trialDays)?.trialDays,
      purchase,
      restore,
    }),
    [isPro, storeLive, plans, plansStatus, reloadPlans, purchase, restore],
  );
  return <ProCtx.Provider value={value}>{children}</ProCtx.Provider>;
}

export function usePro() {
  const c = useContext(ProCtx);
  if (!c) throw new Error('ProProvider missing');
  return c;
}
