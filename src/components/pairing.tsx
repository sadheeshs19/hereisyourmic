import * as Clipboard from 'expo-clipboard';
import { useState } from 'react';
import { ActivityIndicator, Share, Text, TextInput, View } from 'react-native';
import { inviteUrl } from '../lib/legal';
import { LIVE } from '../lib/live';
import { JOIN_SAY, say, useStore } from '../lib/store';
import { UI } from '../lib/theme';
import { Btn, PadSheet, T, useTheme } from './ui';

export const tz = () => { try { return Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC'; } catch { return 'UTC'; } };

/** The six letters, a share button, and what happens next. */
export function Invite() {
  const { snap, act } = useStore();
  const t = useTheme();
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState('');
  if (snap?.partner) return <PadSheet><T k="head" center c={t.ink} style={{ padding: 26 }}>{snap.partner.name} is on the pad with you</T></PadSheet>;
  const code = snap?.pad.code;
  return (
    <View>
      <PadSheet paper="plain">
        <View style={{ padding: 22, alignItems: 'center' }}>
          {code ? <Text accessibilityLabel={`Invite code ${code.split('').join(' ')}`} selectable adjustsFontSizeToFit numberOfLines={1} style={{ fontFamily: UI.bold, fontSize: 46, letterSpacing: 6, color: t.mine }}>{code}</Text> : <ActivityIndicator color={t.accent} />}
          <T k="small" center c={t.ink} style={{ marginTop: 6 }}>Works once, for one person, for 7 days.</T>
        </View>
      </PadSheet>
      <Btn title="Send the invite" disabled={!code} style={{ marginTop: 16 }} onPress={() => void Share.share({ message: `Let's share a notepad. Get TwoPad, then type my code ${code}. ${inviteUrl(code!)}` })} />
      <Btn quiet title={copied ? 'Copied' : 'Copy the code'} disabled={!code} onPress={() => { void Clipboard.setStringAsync(code!); setCopied(true); }} />
      <Btn quiet title="Make a new code" disabled={!code} onPress={() => { setError(''); setCopied(false); act('new_code', { p_pad: snap!.pad.id }).catch((e) => setError(say(e))); }} />
      {error ? <T center>{error}</T> : null}
    </View>
  );
}

/** Start a pad, or type a partner's code. */
export function CreateOrJoin({ name, initialCode, fresh, onDone }: { name: string; initialCode?: string; fresh?: boolean; onDone: (joined: boolean) => void }) {
  const { goLive, openPad, startDemo, local } = useStore();
  const t = useTheme();
  const [code, setCode] = useState(initialCode ?? '');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const { call } = useStore();
  const run = async (join: boolean) => {
    setBusy(true); setError('');
    try {
      const mine = local.mode === 'live' && !fresh ? [] : await goLive(name);
      if (join) {
        const r = await call<{ ok: boolean; why?: string; pad?: string }>('join_pad', { p_code: code });
        if (!r.ok) { setError(JOIN_SAY[r.why!] ?? 'That did not work. Try again.'); return; }
        openPad(r.pad!); onDone(true);
      } else {
        // Reinstalled on the same iPhone? Then the pad is still there.
        const id = mine[0] ? mine[0].id : await call<string>('create_pad', { p_tz: tz() });
        openPad(id); onDone(Boolean(mine[0]?.partner));
      }
    } catch (e) { setError(say(e)); } finally { setBusy(false); }
  };
  if (!LIVE) return (
    <View>
      <T style={{ marginBottom: 18 }}>This test build has no server yet, so two iPhones cannot share a pad. You can try everything with Robin, a pretend partner on this iPhone.</T>
      <Btn title="Try the demo with Robin" onPress={() => { startDemo(name); onDone(true); }} />
    </View>
  );
  return (
    <View>
      <T k="strong" style={{ marginBottom: 8 }}>Have a code from your partner?</T>
      <TextInput accessibilityLabel="Invite code" value={code} onChangeText={(v) => setCode(v.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 6))} autoCapitalize="characters" autoCorrect={false} placeholder="ABC234" placeholderTextColor={`${t.ink}80`}
        style={{ backgroundColor: t.paper, color: t.mine, borderRadius: 6, fontFamily: UI.bold, fontSize: 32, letterSpacing: 5, padding: 14, textAlign: 'center' }} />
      <Btn title="Join their pad" disabled={busy || code.length !== 6} style={{ marginTop: 12 }} onPress={() => void run(true)} />
      <T k="strong" center style={{ marginTop: 26, marginBottom: 8 }}>First one here?</T>
      <Btn title={busy ? 'One moment' : 'Start our pad'} disabled={busy} onPress={() => void run(false)} />
      {error ? <T center accessibilityLiveRegion="polite" style={{ marginTop: 14 }}>{error}</T> : null}
      {fresh ? <Btn quiet title="Look around first with a pretend partner" disabled={busy} style={{ marginTop: 14 }} onPress={() => { startDemo(name); onDone(true); }} /> : null}
    </View>
  );
}
