import AsyncStorage from "@react-native-async-storage/async-storage";
import * as AppleAuthentication from "expo-apple-authentication";
import { Platform } from "react-native";
import Purchases from "react-native-purchases";

// Who is playing. There is no Melo server: signing in with Apple keeps a private Apple ID number on this phone
// and ties Melo Plus to it in RevenueCat. Progress and streak always stay on the phone, signed in or not.
const KEY = "melo:account:v1";
export type Account = { kind: "apple"; id: string; name?: string } | { kind: "skipped" };

export async function loadAccount(): Promise<Account | null> {
  try {
    const raw = await AsyncStorage.getItem(KEY);
    return raw ? (JSON.parse(raw) as Account) : null;
  } catch {
    return null;
  }
}

export async function skipSignIn(): Promise<Account> {
  const a: Account = { kind: "skipped" };
  await AsyncStorage.setItem(KEY, JSON.stringify(a));
  return a;
}

export async function appleAvailable() {
  return Platform.OS === "ios" && (await AppleAuthentication.isAvailableAsync().catch(() => false));
}

// Returns null when the person cancels.
export async function signInWithApple(storeLive: boolean): Promise<Account | null> {
  try {
    const c = await AppleAuthentication.signInAsync({
      requestedScopes: [AppleAuthentication.AppleAuthenticationScope.FULL_NAME],
    });
    const name = c.fullName?.givenName ?? undefined;
    const a: Account = { kind: "apple", id: c.user, name };
    await AsyncStorage.setItem(KEY, JSON.stringify(a));
    if (storeLive) await Purchases.logIn(c.user).catch(() => {});
    return a;
  } catch (e: any) {
    if (e?.code === "ERR_REQUEST_CANCELED") return null;
    throw e;
  }
}

// Signs out and forgets the Apple ID number on this phone. Lesson progress on the phone is kept.
export async function signOut(storeLive: boolean) {
  await AsyncStorage.removeItem(KEY);
  if (storeLive) await Purchases.logOut().catch(() => {});
}
