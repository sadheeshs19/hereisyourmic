import { router, useFocusEffect, useLocalSearchParams } from 'expo-router';
import { useCallback, useState } from 'react';
import { CreateOrJoin, Invite } from '../components/pairing';
import { Btn, Card, Row, Screen, T, useTheme } from '../components/ui';
import { usePurchases } from '../lib/purchases';
import { useStore } from '../lib/store';

export default function Pads() {
  const { code } = useLocalSearchParams<{ code?: string }>();
  const { snap, local, demo, call, openPad } = useStore();
  const { isPremium } = usePurchases();
  const t = useTheme();
  const [pads, setPads] = useState<{ id: string; partner: string | null }[]>([]);
  const [adding, setAdding] = useState(Boolean(code));
  const load = useCallback(() => { if (local.mode) call<typeof pads>('my_pads').then(setPads).catch(() => {}); }, [call, local.mode]);
  useFocusEffect(load);
  const show = adding || !local.padId;
  return (
    <Screen title="Your pads">
      {snap && !snap.partner && !adding ? <><T style={{ marginBottom: 12 }}>Your partner gets TwoPad and types this code.</T><Invite /></> : null}
      {pads.length ? <Card style={{ marginTop: 16 }}>{pads.map((p) => <Row key={p.id} title={p.partner ? `With ${p.partner}` : 'Waiting for a partner'} onPress={() => { openPad(p.id); router.back(); }} right={<T k="small" c={t.ink}>{p.id === local.padId ? 'Open now' : 'Open'}</T>} />)}</Card> : null}
      {show ? <CreateOrJoin name={local.name} initialCode={code} onDone={() => { setAdding(false); router.replace('/main'); }} />
        // A code from a partner always works. Only starting extra pads is Premium.
        : <><Btn quiet title={demo ? 'Leave the demo and share a real pad' : 'Join with a code'} onPress={() => setAdding(true)} />
            {demo ? null : <Btn quiet title={isPremium ? 'Start another pad' : 'Start another pad (Premium)'} onPress={() => (isPremium ? setAdding(true) : router.push('/paywall?from=pads'))} />}</>}
    </Screen>
  );
}
