import { useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';
import { Share, View } from 'react-native';
import { BlockView } from '../components/blocks';
import { Btn, PadSheet, Screen, T } from '../components/ui';
import type { Page } from '../lib/rules.ts';
import { say, useStore } from '../lib/store';
import { ROW } from '../lib/theme';

export default function History() {
  const { snap, history } = useStore();
  const [pages, setPages] = useState<Page[] | null>(null);
  const [error, setError] = useState('');
  const [n, setN] = useState(20);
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
      {pages && pages.length < earlier && pages.length >= n ? <Btn title="Show older pages" onPress={() => setN(n + 20)} /> : null}
      {pages?.length ? <Btn quiet title="Share these pages as text" onPress={share} /> : null}
    </Screen>
  );
}
