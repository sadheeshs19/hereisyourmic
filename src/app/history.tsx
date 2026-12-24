import { router, useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';
import { Share, View } from 'react-native';
import { BlockView } from '../components/blocks';
import { Btn, PadSheet, Screen, T } from '../components/ui';
import { usePurchases } from '../lib/purchases';
import { FREE_PAGES, type Page } from '../lib/rules.ts';
import { say, useStore } from '../lib/store';
import { ROW } from '../lib/theme';

export default function History() {
  const { snap, history } = useStore();
  const { isPremium } = usePurchases();
  const [pages, setPages] = useState<Page[] | null>(null);
  const [error, setError] = useState('');
  const n = isPremium ? 200 : FREE_PAGES;
  useFocusEffect(useCallback(() => { history(n).then(setPages).catch((e) => setError(say(e).replace('not saved', 'not loaded'))); }, [history, n]));
  const earlier = (snap?.pages ?? 1) - 1;
  const name = (id: string) => (id === snap?.me.id ? snap.me.name : snap?.partner?.name ?? 'Partner');
  const share = () => void Share.share({ message: (pages ?? []).map((p) => `${new Date(p.closedAt).toDateString()}\n${p.blocks.map((b) => `${name(b.author)}: ${b.kind === 'check' ? (b.done ? '[x] ' : '[ ] ') : ''}${b.text || `(${b.kind})`}`).join('\n')}`).join('\n\n') });
  return (
    <Screen title="Earlier pages">
      {error ? <T>{error}</T> : null}
      {pages && !pages.length ? <T>When you turn to a new page, the old one is kept here.</T> : null}
      {pages?.map((p) => (
        <View key={p.id} style={{ marginBottom: 24 }}>
          <T k="strong" style={{ marginBottom: 6 }}>{new Date(p.closedAt).toLocaleDateString(undefined, { weekday: 'long', day: 'numeric', month: 'long' })}</T>
          <PadSheet paper={snap?.pad.paper}><View style={{ paddingHorizontal: 18, paddingBottom: ROW / 2 }}>{p.blocks.map((b) => <BlockView key={b.id} block={b} />)}</View></PadSheet>
        </View>
      ))}
      {!isPremium && earlier > FREE_PAGES ? <><T style={{ marginBottom: 10 }}>{earlier - FREE_PAGES} older {earlier - FREE_PAGES === 1 ? 'page is' : 'pages are'} kept safe. Premium opens them all.</T><Btn title="See Premium" onPress={() => router.push('/paywall?from=history')} /></> : null}
      {pages?.length ? <Btn quiet title="Share these pages as text" onPress={share} /> : null}
    </Screen>
  );
}
