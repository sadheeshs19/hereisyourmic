import AsyncStorage from '@react-native-async-storage/async-storage';
import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { Alert, Platform } from 'react-native';
import Purchases, { CustomerInfo, PurchasesPackage } from 'react-native-purchases';
import type { T } from './i18n';

// One-time unlock: RevenueCat entitlement `pro`, current offering with a `lifetime` package.
// With no key the app runs in preview mode; only a test build (EXPO_PUBLIC_TEST_UNLOCK=1) can unlock it.
const RC_KEY = Platform.select({ ios: process.env.EXPO_PUBLIC_RC_IOS_KEY, android: process.env.EXPO_PUBLIC_RC_ANDROID_KEY, default: undefined });
const TEST_UNLOCK = process.env.EXPO_PUBLIC_TEST_UNLOCK === '1';
const K_TEST = 'sprechprobe.testPro';
const PLANNED_PRICE = '29,99 €';

type Ctx = { isPro: boolean; testMode: boolean; price: string; userId: string | null; loadPrice: () => Promise<boolean>; purchase: (t: T) => Promise<boolean>; restore: (t: T) => Promise<boolean> };
const ProCtx = createContext<Ctx | null>(null);
const has = (ci: CustomerInfo) => !!ci.entitlements.active.pro;

export function ProProvider({ children }: { children: React.ReactNode }) {
  const [isPro, setIsPro] = useState(false);
  const [pkg, setPkg] = useState<PurchasesPackage | null>(null);
  const [userId, setUserId] = useState<string | null>(null);
  useEffect(() => {
    if (!RC_KEY) {
      AsyncStorage.getItem(K_TEST).then(v => setIsPro(TEST_UNLOCK && v === '1')).catch(() => {});
      return;
    }
    try {
      Purchases.configure({ apiKey: RC_KEY });
    } catch {
      return;
    }
    const listener = (ci: CustomerInfo) => setIsPro(has(ci));
    Purchases.addCustomerInfoUpdateListener(listener);
    Purchases.getCustomerInfo().then(listener).catch(() => {});
    Purchases.getAppUserID().then(setUserId).catch(() => {});
    Purchases.getOfferings().then(o => setPkg(o.current?.lifetime ?? null)).catch(() => {});
    return () => {
      Purchases.removeCustomerInfoUpdateListener(listener);
    };
  }, []);

  // The offering may have failed to load while the phone was offline, so the paywall can ask again.
  const loadPrice = useCallback(async () => {
    if (!RC_KEY) return true;
    try {
      const p = (await Purchases.getOfferings()).current?.lifetime ?? null;
      if (p) setPkg(p);
      return !!p;
    } catch {
      return false;
    }
  }, []);

  const purchase = useCallback(async (t: T) => {
    if (!RC_KEY) {
      if (TEST_UNLOCK) {
        await AsyncStorage.setItem(K_TEST, '1').catch(() => {});
        setIsPro(true);
        return true;
      }
      Alert.alert(t.soon, t.soonB);
      return false;
    }
    try {
      // Never start a purchase before its price is on screen.
      if (!pkg) {
        Alert.alert(t.failBuy, t.tryAgain);
        return false;
      }
      const { customerInfo } = await Purchases.purchasePackage(pkg);
      setIsPro(has(customerInfo));
      return has(customerInfo);
    } catch (e: any) {
      if (!e?.userCancelled) Alert.alert(t.failBuy, t.tryAgain);
      return false;
    }
  }, [pkg]);

  const restore = useCallback(async (t: T) => {
    if (!RC_KEY) {
      Alert.alert(t.nothing, t.soonB);
      return false;
    }
    try {
      const ci = await Purchases.restorePurchases();
      setIsPro(has(ci));
      if (has(ci)) Alert.alert(t.restored);
      else Alert.alert(t.nothing, t.nothingB);
      return has(ci);
    } catch {
      Alert.alert(t.nothing, t.tryAgain);
      return false;
    }
  }, []);
  const value = useMemo(() => ({ isPro, testMode: !RC_KEY && TEST_UNLOCK, price: pkg?.product.priceString ?? (RC_KEY ? '' : PLANNED_PRICE), userId, loadPrice, purchase, restore }), [isPro, pkg, userId, loadPrice, purchase, restore]);
  return <ProCtx.Provider value={value}>{children}</ProCtx.Provider>;
}
export function usePro() {
  const c = useContext(ProCtx);
  if (!c) throw new Error('ProProvider missing');
  return c;
}
