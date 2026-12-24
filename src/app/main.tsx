import * as ImagePicker from 'expo-image-picker';
import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useRef, useState, type ComponentRef } from 'react';
import { Alert, KeyboardAvoidingView, Platform, Pressable, ScrollView, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { BlockView } from '../components/blocks';
import { Play } from '../components/play';
import { Us } from '../components/us';
import { Btn, DemoBar, Icon, IconBtn, PadSheet, T, tap, useTheme, type IconName } from '../components/ui';
import { lineText } from '../lib/labels';
import { shrinkPhoto } from '../lib/photo';
import { usePurchases } from '../lib/purchases';
import { say, useStore } from '../lib/store';
import { ROW, fontOf } from '../lib/theme';

type Tab = 'pad' | 'play' | 'us';
const TABS: { id: Tab; name: string; icon: IconName }[] = [{ id: 'pad', name: 'Pad', icon: 'pen' }, { id: 'play', name: 'Play', icon: 'play' }, { id: 'us', name: 'Us', icon: 'us' }];

export default function Main() {
  const q = useLocalSearchParams<{ tab?: Tab }>();
  const { snap, closed, local } = useStore();
  const t = useTheme();
  const inset = useSafeAreaInsets();
  const [tab, setTab] = useState<Tab>(q.tab ?? 'pad');
  // A tap on an alert or widget can name a tab while this screen is already open.
  // eslint-disable-next-line react-hooks/set-state-in-effect
  useEffect(() => { if (q.tab) setTab(q.tab); }, [q.tab]);
  const waiting = snap?.line && snap.line.k !== 'waiting';
  return (
    <View style={{ flex: 1, backgroundColor: t.desk, paddingTop: inset.top }}>
      <DemoBar />
      <View style={{ flexDirection: 'row', alignItems: 'center', paddingLeft: 20, paddingRight: 6, minHeight: 56 }}>
        <Pressable accessibilityRole="button" accessibilityHint="Shows your pads and invite code" onPress={() => { tap(); router.push('/pads'); }} style={{ flex: 1 }}>
          <T k="head" numberOfLines={1}>{snap ? (snap.partner ? `${snap.me.name} & ${snap.partner.name}` : 'Waiting for your partner') : 'TwoPad'}</T>
        </Pressable>
        <IconBtn name="page" label="Earlier pages" disabled={!snap} onPress={() => router.push('/history')} />
        <IconBtn name="gear" label="Settings" onPress={() => router.push('/settings')} />
      </View>
      {!local.padId ? (
        <View style={{ flex: 1, justifyContent: 'center', padding: 28 }}>
          <T k="title" center>{closed ? 'That pad has been closed' : 'No pad open'}</T>
          <T center style={{ marginVertical: 14 }}>{closed ? 'Everything on it has been erased. You can start a new one whenever you like.' : 'Start one, or join with a code.'}</T>
          <Btn title="Start or join a pad" onPress={() => router.push('/pads')} />
        </View>
      ) : !snap ? <View style={{ flex: 1, justifyContent: 'center', padding: 28 }}><T center>Opening your pad</T></View>
        : tab === 'pad' ? <Pad goPlay={() => setTab('play')} /> : tab === 'play' ? <Play /> : <Us />}
      <View accessibilityRole="tablist" style={{ flexDirection: 'row', backgroundColor: t.desk, borderTopWidth: 2, borderColor: t.text, paddingBottom: Math.max(inset.bottom - 8, 6) }}>
        {TABS.map((x) => (
          <Pressable key={x.id} accessibilityRole="tab" accessibilityState={{ selected: tab === x.id }} accessibilityLabel={x.id === 'play' && waiting ? 'Play, something is waiting for you' : x.name} onPress={() => { tap(); setTab(x.id); }}
            style={{ flex: 1, minHeight: 56, alignItems: 'center', justifyContent: 'center', opacity: tab === x.id ? 1 : 0.62 }}>
            <Icon name={x.icon} color={t.text} />
            <T k="small" c={t.text}>{x.name}</T>
            {x.id === 'play' && waiting ? <View style={{ position: 'absolute', top: 7, left: '58%', width: 11, height: 11, borderRadius: 6, backgroundColor: t.accent }} /> : null}
          </Pressable>
        ))}
      </View>
    </View>
  );
}

function Pad({ goPlay }: { goPlay: () => void }) {
  const { snap: s, addBlock, addPhoto, act } = useStore();
  const { isPremium } = usePurchases();
  const t = useTheme();
  const [text, setText] = useState('');
  const [list, setList] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const scroll = useRef<ComponentRef<typeof ScrollView>>(null);
  const snap = s!;
  const f = fontOf(snap.pad.font);
  const run = async (job: () => Promise<unknown>) => { setBusy(true); setError(''); try { await job(); return true; } catch (e) { setError(say(e)); return false; } finally { setBusy(false); } };
  const write = async () => { const v = text.trim(); if (v && !busy && await run(() => addBlock(list ? 'check' : 'text', v))) { setText(''); scroll.current?.scrollToEnd(); } };
  const pickPhoto = async () => {
    if (!isPremium) return router.push('/paywall?from=photo');
    const r = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ['images'], quality: 1 });
    if (!r.canceled) await run(async () => addPhoto(await shrinkPhoto(r.assets[0]), text.trim()).then(() => setText('')));
  };
  const turn = () => Alert.alert('Turn to a new page?', 'This page moves to your earlier pages.', [{ text: 'Cancel', style: 'cancel' }, { text: 'Turn the page', onPress: () => void run(() => act('turn_page', { p_pad: snap.pad.id })) }]);
  const line = lineText(snap.line, snap.partner?.name ?? 'your partner');
  const tools: [IconName, string, () => void, boolean?][] = [
    ['pen', 'Note', () => setList(false), !list], ['box', 'List', () => setList(true), list], ['draw', 'Doodle', () => router.push(isPremium ? '/doodle' : '/paywall?from=doodle')],
    ['photo', 'Photo', () => void pickPhoto()], ['clock', 'Later', () => router.push(isPremium ? '/later' : '/paywall?from=later')],
  ];
  return (
    <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} keyboardVerticalOffset={110} style={{ flex: 1 }}>
      <ScrollView ref={scroll} keyboardShouldPersistTaps="handled" keyboardDismissMode="interactive" contentContainerStyle={{ paddingHorizontal: 16, paddingBottom: 14, flexGrow: 1 }}>
        {line ? (
          <Pressable accessibilityRole="button" onPress={() => { tap(); goPlay(); }} style={{ minHeight: 44, flexDirection: 'row', alignItems: 'center', paddingHorizontal: 6 }}>
            <T k="strong" style={{ flex: 1 }}>{line}</T><Icon name="next" color={t.text} size={20} />
          </Pressable>
        ) : null}
        <PadSheet paper={snap.pad.paper} style={{ flexGrow: 1 }}>
          <View style={{ paddingHorizontal: 18, paddingBottom: ROW, minHeight: ROW * 8 }}>
            {snap.blocks.length ? snap.blocks.map((b) => (
              <BlockView key={b.id} block={b} onPress={() => router.push(`/note?id=${b.id}`)} onCheck={() => void run(() => act('check_block', { p_id: b.id, p_done: !b.done }))} />
            )) : <T c={t.ink} style={{ lineHeight: ROW, opacity: 0.8 }}>{snap.partner ? 'A clean page. Write the first thing that comes to mind.' : 'A clean page. Leave something for your partner to find when they join.'}</T>}
          </View>
        </PadSheet>
        {!snap.partner ? <Btn title="Invite your partner" style={{ marginTop: 14 }} onPress={() => router.push('/pads')} /> : snap.blocks.some((b) => !b.releaseAt) ? <Btn quiet title="Turn to a new page" onPress={turn} /> : null}
      </ScrollView>
      {error ? <T center accessibilityLiveRegion="polite" style={{ paddingHorizontal: 20, paddingVertical: 6 }}>{error}</T> : null}
      <View style={{ paddingHorizontal: 12, paddingBottom: 6 }}>
        <View style={{ flexDirection: 'row' }}>
          {tools.map(([icon, name, go, on]) => (
            <Pressable key={name} accessibilityRole="button" accessibilityLabel={name} accessibilityState={{ selected: !!on }} disabled={busy} onPress={() => { tap(); go(); }}
              style={{ flex: 1, minHeight: 50, alignItems: 'center', justifyContent: 'center', borderRadius: 10, backgroundColor: on ? t.paper : 'transparent' }}>
              <Icon name={icon} color={on ? t.mine : t.text} size={22} /><T k="small" c={on ? t.mine : t.text} style={{ fontSize: 13, lineHeight: 17 }}>{name}</T>
            </Pressable>
          ))}
        </View>
        <View style={{ flexDirection: 'row', alignItems: 'flex-end', backgroundColor: t.paper, borderRadius: 10, marginTop: 4 }}>
          <TextInput accessibilityLabel={list ? 'New list item' : 'New note'} value={text} onChangeText={setText} multiline={!list} onSubmitEditing={list ? () => void write() : undefined} submitBehavior={list ? 'submit' : undefined} maxLength={2000}
            placeholder={list ? 'Add to the list' : 'Write on the pad'} placeholderTextColor={`${t.ink}90`} style={{ flex: 1, maxHeight: 130, minHeight: 50, paddingHorizontal: 16, paddingTop: 12, paddingBottom: 10, fontFamily: f.family, fontSize: f.size, color: t.mine }} />
          <Pressable accessibilityRole="button" accessibilityLabel="Add to the pad" disabled={busy || !text.trim()} onPress={() => { tap(); void write(); }} style={{ margin: 5, width: 42, height: 42, borderRadius: 21, backgroundColor: t.accent, alignItems: 'center', justifyContent: 'center', opacity: busy || !text.trim() ? 0.4 : 1 }}>
            <Icon name="check" color={t.onAccent} />
          </Pressable>
        </View>
      </View>
    </KeyboardAvoidingView>
  );
}
