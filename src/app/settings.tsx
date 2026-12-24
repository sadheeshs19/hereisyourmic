import { router } from 'expo-router';
import { useState } from 'react';
import { Alert, Linking, Platform, Switch, View } from 'react-native';
import { Card, Pick, Row, Screen, T } from '../components/ui';
import { PRIVACY_URL, SUPPORT_EMAIL, SUPPORT_URL, TERMS_URL } from '../lib/legal';
import { allowed, askPermission, setReminder, type Reminder } from '../lib/notify';
import { usePurchases } from '../lib/purchases';
import { say, useStore } from '../lib/store';

export default function Settings() {
  const { snap, local, set, demo, closePad, deleteEverything, registerPush } = useStore();
  const { isPremium, restore, preview } = usePurchases();
  const [msg, setMsg] = useState('');
  const [busy, setBusy] = useState(false);
  const them = snap?.partner?.name ?? 'your partner';
  const run = async (job: () => Promise<unknown>) => { setBusy(true); setMsg(''); try { await job(); } catch (e) { setMsg(/not saved/.test(say(e)) ? 'That did not finish. Check your connection and try again.' : say(e)); } finally { setBusy(false); } };
  const sure = (title: string, body: string, yes: string, job: () => Promise<unknown>) => Alert.alert(title, body, [{ text: 'Cancel', style: 'cancel' }, { text: yes, style: 'destructive', onPress: () => void run(job) }]);
  const remind = async (r: Reminder) => { if (await setReminder(r) || r === 'off') set({ reminder: r }); else setMsg('Alerts are off for TwoPad. Turn them on in Settings, Notifications.'); };
  const alerts = () => void run(async () => { if (await askPermission()) { await registerPush(); setMsg('Alerts are on.'); } else if (Platform.OS !== 'web' && !(await allowed())) await Linking.openSettings(); });
  return (
    <Screen title="Settings">
      {msg ? <T accessibilityLiveRegion="polite" style={{ marginBottom: 12 }}>{msg}</T> : null}
      <Card>
        <Row title={isPremium ? 'Premium is on' : 'See Premium'} note={isPremium ? 'Thank you for supporting TwoPad' : 'More pads, doodles, photos, games and themes'} onPress={() => router.push('/paywall')} />
        <Row title="Restore purchases" onPress={() => void run(async () => { const r = await restore(); setMsg(r === 'restored' ? 'Premium is back on.' : r === 'none' ? 'No active subscription was found for this Apple Account.' : 'The App Store could not be reached. Try again later.'); })} />
        {isPremium && !preview ? <Row title="Manage subscription" onPress={() => void Linking.openURL('https://apps.apple.com/account/subscriptions')} /> : null}
        {preview ? <Row title="Test build: preview Premium" note="Only in builds without a store key. No purchase is made." right={<Switch accessibilityLabel="Preview Premium" value={isPremium} onValueChange={preview} />} /> : null}
      </Card>
      <Card>
        <Row title="Your pads and invite code" onPress={() => router.push('/pads')} />
        <Row title="Theme, paper and handwriting" onPress={() => router.push('/style')} />
        <Row title="Widgets" onPress={() => router.push('/widget')} />
        {demo ? null : <Row title="Alerts for notes and moves" onPress={alerts} />}
      </Card>
      <T k="strong">Remind me about the daily question</T>
      <View style={{ flexDirection: 'row', gap: 8, marginTop: 8, marginBottom: 22 }}>{([['off', 'Off'], ['am', 'Morning'], ['pm', 'Evening']] as const).map(([id, l]) => <Pick key={id} label={l} on={local.reminder === id} onPress={() => void remind(id)} />)}</View>
      {snap?.partner ? <><T k="head">Safety</T><Card style={{ marginTop: 8 }}>
        <Row title={`Report ${them}`} onPress={() => router.push('/report')} />
        <Row title="Unpair and erase this pad" note="Ends the pad for both of you" danger onPress={busy ? undefined : () => sure('Unpair?', `The pad with ${them} closes for both of you. All its notes, photos and games are erased and cannot be brought back. To keep a copy, share your earlier pages first.`, 'Unpair and erase', () => closePad('unpair'))} />
        <Row title={`Block ${them}`} note="Unpairs, erases the pad, and keeps them from joining you again" danger onPress={busy ? undefined : () => sure(`Block ${them}?`, 'The pad closes for both of you and everything on it is erased. They cannot join a pad with you again.', 'Block', () => closePad('block_partner'))} />
      </Card></> : null}
      <T k="head">Help and your data</T>
      <Card style={{ marginTop: 8 }}>
        <Row title="Help" onPress={() => void Linking.openURL(SUPPORT_URL)} />
        <Row title="Write to us" note={SUPPORT_EMAIL} onPress={() => void Linking.openURL(`mailto:${SUPPORT_EMAIL}?subject=TwoPad`)} />
        <Row title="Terms and content rules" onPress={() => void Linking.openURL(TERMS_URL)} />
        <Row title="Privacy" onPress={() => void Linking.openURL(PRIVACY_URL)} />
        <Row title={demo ? 'Erase the demo and start over' : 'Delete my account and shared history'} note={demo ? undefined : 'Erases every pad you are on, for both people. A subscription is cancelled separately, in your Apple Account.'} danger onPress={busy ? undefined : () => sure(demo ? 'Erase the demo?' : 'Delete your account?', demo ? 'You go back to the welcome screen.' : 'Your account and every pad you share are erased for both people. This cannot be undone. It does not cancel a subscription.', demo ? 'Erase' : 'Delete everything', async () => { await setReminder('off'); await deleteEverything(); router.replace('/onboarding'); })} />
      </Card>
    </Screen>
  );
}
