import { ExtensionStorage } from '@bacons/apple-targets';
import { Platform } from 'react-native';
import { API_KEY, API_URL } from './live';
import { toWidget, type Snapshot } from './rules.ts';

// What the app leaves for the widget in the shared App Group (read in targets/widget/Data.swift).
const group = new ExtensionStorage('group.com.snowpark.twopad');
let last = '';

/** Saves the latest pad for the widget and asks iOS to redraw it. iOS decides when that happens. */
export function feedWidget(s: Snapshot | null, demo: boolean, lock: string) {
  if (Platform.OS !== 'ios') return;
  const pad = s ? JSON.stringify(toWidget(s)) : '';
  const next = [pad, demo, lock, s?.widgetToken].join('|');
  if (next === last) return;
  last = next;
  group.set('pad', pad);
  group.set('lock', lock);
  group.set('demo', demo ? '1' : '0');
  // With these the widget can look for news on its own: one document, at a long secret address. In the demo there is nowhere to look.
  group.set('token', s && !demo ? s.widgetToken : '');
  group.set('api', s && !demo ? API_URL : '');
  group.set('key', s && !demo ? API_KEY : '');
  ExtensionStorage.reloadWidget();
}
