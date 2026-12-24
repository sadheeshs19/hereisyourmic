import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Crypto from 'expo-crypto';
import * as SecureStore from 'expo-secure-store';
import { Platform } from 'react-native';

// A random install ID. No name, email or device ID is behind it. It lives in the
// keychain, so deleting and reinstalling the app doesn't hand out another free render.
const KEY = 'roomlark.uid';
const make = () => 'rlk_' + Array.from(Crypto.getRandomBytes(16), b => b.toString(16).padStart(2, '0')).join('');

export async function getUid(): Promise<string> {
  if (Platform.OS !== 'web') {
    try {
      const have = await SecureStore.getItemAsync(KEY);
      if (have) return have;
    } catch {}
  }
  const kept = await AsyncStorage.getItem(KEY).catch(() => null);
  const uid = kept ?? make();
  await AsyncStorage.setItem(KEY, uid).catch(() => {});
  if (Platform.OS !== 'web') await SecureStore.setItemAsync(KEY, uid, { keychainAccessible: SecureStore.AFTER_FIRST_UNLOCK }).catch(() => {});
  return uid;
}
