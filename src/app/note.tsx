import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Alert, TextInput, View } from 'react-native';
import { Photo, when } from '../components/blocks';
import { Btn, Screen, Strokes, T, useTheme } from '../components/ui';
import { say, useStore } from '../lib/store';
import { fontOf } from '../lib/theme';

/** Look closer at one thing on the pad: change it, remove it, hide it or report it. */
export default function Note() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { snap, act, addBlock, deleteBlock, local, set } = useStore();
  const t = useTheme();
  const b = snap?.blocks.find((x) => x.id === id);
  const [start] = useState(b);
  const [text, setText] = useState(b?.text ?? '');
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState('');
  const [clash, setClash] = useState(false);
  if (!snap || !start) return <Screen close title="Note"><T>This note is no longer on the page.</T></Screen>;
  const f = fontOf(snap.pad.font);
  const mine = start.author === snap.me.id;
  const them = snap.partner?.name ?? 'Your partner';
  const canType = start.kind !== 'doodle';
  const run = async (job: () => Promise<unknown>) => { setBusy(true); setMsg(''); try { await job(); router.back(); } catch (e) { setMsg(say(e)); } finally { setBusy(false); } };
  const save = async () => {
    if (text.trim() === start.text) return router.back();
    setBusy(true); setMsg('');
    try {
      const r = await act<{ ok: boolean; why?: string }>('save_block', { p_id: id, p_text: text, p_rev: start.rev });
      if (r.ok) router.back();
      else { setClash(true); setMsg(r.why === 'gone' ? `${them} removed this note while you were writing. You can add yours as a new note.` : `${them} changed this while you were writing. Theirs is on the pad now. You can add yours next to it.`); }
    } catch (e) { setMsg(say(e)); } finally { setBusy(false); }
  };
  const remove = () => Alert.alert('Remove this from the pad?', 'It goes for both of you.', [{ text: 'Cancel', style: 'cancel' }, { text: 'Remove', style: 'destructive', onPress: () => void run(() => deleteBlock(id, start.data?.path)) }]);
  return (
    <Screen close title={mine ? 'Your note' : `From ${them}`}>
      {start.kind === 'doodle' ? <View style={{ aspectRatio: 1, backgroundColor: t.paper, borderRadius: 6 }}><Strokes strokes={start.data?.strokes ?? []} size="100%" dark={t.dark} /></View> : null}
      {start.kind === 'photo' ? <Photo block={start} /> : null}
      {canType ? <TextInput accessibilityLabel="Note text" value={text} onChangeText={setText} multiline maxLength={2000} placeholder={start.kind === 'photo' ? 'Add a caption' : ''} placeholderTextColor={`${t.ink}90`}
        style={{ backgroundColor: t.paper, borderRadius: 6, marginTop: 10, padding: 16, minHeight: start.kind === 'photo' ? 60 : 160, textAlignVertical: 'top', fontFamily: f.family, fontSize: f.size, lineHeight: f.size * 1.45, color: mine ? t.mine : t.theirs }} /> : null}
      <T k="small" style={{ marginVertical: 12 }}>{start.releaseAt ? `Opens for ${them} on ${when(start.releaseAt)}` : `Written ${when(start.at)}`}{start.editor !== start.author ? `, changed by ${start.editor === snap.me.id ? 'you' : them}` : ''}</T>
      {msg ? <T accessibilityLiveRegion="polite" style={{ marginBottom: 12 }}>{msg}</T> : null}
      {clash ? <Btn title="Add mine as a new note" disabled={busy || !text.trim()} onPress={() => void run(() => addBlock(start.kind === 'check' ? 'check' : 'text', text))} />
        : canType ? <Btn title="Save" disabled={busy || (start.kind !== 'photo' && !text.trim())} onPress={() => void save()} /> : null}
      <Btn quiet title="Remove from the pad" disabled={busy} onPress={remove} />
      {mine ? null : <>
        <Btn quiet title="Hide on my iPhone" onPress={() => { set({ hidden: [...local.hidden.filter((x) => x !== `show-${id}`), id] }); router.back(); }} />
        <Btn quiet title="Report this" onPress={() => router.replace(`/report?id=${id}`)} />
      </>}
    </Screen>
  );
}
