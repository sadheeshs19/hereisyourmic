import AsyncStorage from '@react-native-async-storage/async-storage';
import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { Alert, Platform } from 'react-native';
import Purchases, { CustomerInfo, INTRO_ELIGIBILITY_STATUS, PurchasesPackage } from 'react-native-purchases';

// RevenueCat public SDK keys come from the build's environment (EAS env vars).
// With no key the paywall shows the planned prices, and only a test build
// (EXPO_PUBLIC_TEST_UNLOCK=1) can switch Pro on, for trying the app.
const RC_KEY = Platform.select({
  ios: process.env.EXPO_PUBLIC_RC_IOS_KEY,
  android: process.env.EXPO_PUBLIC_RC_ANDROID_KEY,
  default: undefined,
});
const TEST_UNLOCK = process.env.EXPO_PUBLIC_TEST_UNLOCK === '1';
export const ENTITLEMENT = 'pro';
const K_TEST = 'bocado.testPro';

export type Plan = {
  id: 'annual' | 'weekly';
  title: string;
  price: string;
  perWeek?: string;
  trial?: string;
  pkg?: PurchasesPackage;
};

// Only for builds with no store key (demo and test). Live builds show nothing but the store's own prices.
// Same as the US prices in App Store Connect.
const FALLBACK_PLANS: Plan[] = [
  { id: 'annual', title: 'Anual', price: '$29.99 / año', perWeek: '$0.58 / semana', trial: '3 días gratis' },
  { id: 'weekly', title: 'Semanal', price: '$3.99 / semana' },
];

type Ctx = {
  isPro: boolean;
  storeLive: boolean;
  plansState: 'loading' | 'ready' | 'failed';
  reloadPlans: () => void;
  testMode: boolean;
  plans: Plan[];
  purchase: (p: Plan) => Promise<boolean>;
  restore: () => Promise<boolean>;
};

function trialText(n: number, unit: string) {
  const u = unit.toUpperCase();
  const word = u === 'DAY' ? (n > 1 ? 'días' : 'día') : u === 'WEEK' ? (n > 1 ? 'semanas' : 'semana') : u === 'MONTH' ? (n > 1 ? 'meses' : 'mes') : 'días';
  return `${n} ${word} gratis`;
}

const ProCtx = createContext<Ctx | null>(null);

function hasPro(ci: CustomerInfo | null) {
  return !!ci?.entitlements.active[ENTITLEMENT];
}

function weekly(pkg: PurchasesPackage): string | undefined {
  const p = pkg.product.pricePerWeekString;
  return p ? `${p} / semana` : undefined;
}

// uid is the app's own user id; the server checks Pro against the same id in RevenueCat.
export function ProProvider({ uid, children }: { uid: string; children: React.ReactNode }) {
  const [isPro, setIsPro] = useState(false);
  const [plans, setPlans] = useState<Plan[]>(RC_KEY ? [] : FALLBACK_PLANS);
  const [plansState, setPlansState] = useState<Ctx['plansState']>(RC_KEY ? 'loading' : 'ready');
  const storeLive = !!RC_KEY;

  const reloadPlans = useCallback(async () => {
    if (!RC_KEY) return;
    setPlansState('loading');
    try {
      const cur = (await Purchases.getOfferings()).current;
      const out: Plan[] = [];
      if (cur?.annual) {
        const product = cur.annual.product;
        const intro = product.introPrice;
        let trial = intro && intro.price === 0 ? trialText(intro.periodNumberOfUnits, intro.periodUnit) : undefined;
        // Someone who already had the trial must see the full price, not "free".
        if (trial && Platform.OS === 'ios') {
          const e = await Purchases.checkTrialOrIntroductoryPriceEligibility([product.identifier]).catch(() => null);
          if (e?.[product.identifier]?.status !== INTRO_ELIGIBILITY_STATUS.INTRO_ELIGIBILITY_STATUS_ELIGIBLE) trial = undefined;
        }
        out.push({ id: 'annual', title: 'Anual', price: `${product.priceString} / año`, perWeek: weekly(cur.annual), trial, pkg: cur.annual });
      }
      if (cur?.weekly) out.push({ id: 'weekly', title: 'Semanal', price: `${cur.weekly.product.priceString} / semana`, pkg: cur.weekly });
      setPlans(out);
      setPlansState(out.length ? 'ready' : 'failed');
    } catch {
      setPlansState('failed');
    }
  }, []);

  useEffect(() => {
    if (!uid) return;
    if (!RC_KEY) {
      AsyncStorage.getItem(K_TEST).then(v => setIsPro(TEST_UNLOCK && v === '1'));
      return;
    }
    try {
      Purchases.configure({ apiKey: RC_KEY, appUserID: uid });
    } catch {
      setPlansState('failed');
      return;
    }
    const listener = (ci: CustomerInfo) => setIsPro(hasPro(ci));
    Purchases.addCustomerInfoUpdateListener(listener);
    Purchases.getCustomerInfo().then(ci => setIsPro(hasPro(ci))).catch(() => {});
    reloadPlans();
    return () => {
      Purchases.removeCustomerInfoUpdateListener(listener);
    };
  }, [uid, reloadPlans]);

  const purchase = useCallback(
    async (p: Plan) => {
      if (!storeLive || !p.pkg) {
        if (TEST_UNLOCK) {
          await AsyncStorage.setItem(K_TEST, '1');
          setIsPro(true);
          return true;
        }
        Alert.alert('Aún no disponible', 'Las compras se activan cuando la app esté en la tienda.');
        return false;
      }
      try {
        const { customerInfo } = await Purchases.purchasePackage(p.pkg);
        const ok = hasPro(customerInfo);
        setIsPro(ok);
        return ok;
      } catch (e: any) {
        if (!e?.userCancelled) Alert.alert('La compra no se completó', e?.message ?? 'Inténtalo de nuevo.');
        return false;
      }
    },
    [storeLive],
  );

  const restore = useCallback(async () => {
    if (!storeLive) {
      if (TEST_UNLOCK) {
        await AsyncStorage.removeItem(K_TEST);
        setIsPro(false);
        Alert.alert('Modo de prueba', 'Bocado Pro se desactivó en este teléfono.');
      } else {
        Alert.alert('Nada que restaurar', 'Las compras se activan cuando la app esté en la tienda.');
      }
      return false;
    }
    try {
      const ci = await Purchases.restorePurchases();
      const ok = hasPro(ci);
      setIsPro(ok);
      Alert.alert(ok ? '¡Bienvenido de nuevo!' : 'No encontramos compras', ok ? 'Bocado Pro está activo otra vez.' : 'No encontramos una suscripción activa de Bocado Pro en esta cuenta.');
      return ok;
    } catch (e: any) {
      Alert.alert('No se pudo restaurar', e?.message ?? 'Inténtalo de nuevo.');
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
