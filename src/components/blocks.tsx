import { useEffect, useState } from 'react';
import { Image, Pressable, Text, View } from 'react-native';
import { looksAbusive } from '../lib/filter';
import type { Block } from '../lib/rules.ts';
import { useStore } from '../lib/store';
import { ROW, fontOf } from '../lib/theme';
import { Icon, Strokes, T, useTheme } from './ui';

export const when = (iso: string) => new Date(iso).toLocaleString(undefined, { weekday: 'short', day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' });

export function Photo({ block }: { block: Block }) {
  const { photo } = useStore();
  const [uri, setUri] = useState(block.data?.thumb ? `data:image/jpeg;base64,${block.data.thumb}` : null);
  useEffect(() => { let on = true; void photo(block.data?.path, block.data?.thumb).then((u) => { if (on && u) setUri(u); }); return () => { on = false; }; }, [photo, block.data?.path, block.data?.thumb]);
  return uri ? <Image source={{ uri }} accessibilityLabel={block.text ? `Photo: ${block.text}` : 'Photo'} style={{ width: '100%', aspectRatio: 1, borderRadius: 3 }} /> : null;
}

/** One thing on the pad, in its writer's ink. */
export function BlockView({ block: b, onPress, onCheck }: { block: Block; onPress?: () => void; onCheck?: () => void }) {
  const { snap, local, set } = useStore();
  const t = useTheme();
  const f = fontOf(snap?.pad.font ?? 'hand');
  const mine = b.author === snap?.me.id;
  const ink = mine ? t.mine : t.theirs;
  const who = mine ? 'You' : snap?.partner?.name ?? 'Your partner';
  const covered = !mine && (local.hidden.includes(b.id) || (looksAbusive(b.text) && !local.hidden.includes(`show-${b.id}`)));
  if (covered) return (
    <Pressable accessibilityRole="button" onPress={() => set({ hidden: [...local.hidden.filter((x) => x !== b.id), `show-${b.id}`] })} style={{ minHeight: ROW, justifyContent: 'center' }}>
      <T k="small" c={t.ink}>Hidden note from {who}. Tap to show it.</T>
    </Pressable>
  );
  const words = <Text style={{ flex: 1, fontFamily: f.family, fontSize: f.size, lineHeight: ROW, color: ink, textDecorationLine: b.kind === 'check' && b.done ? 'line-through' : 'none', opacity: b.kind === 'check' && b.done ? 0.6 : 1 }}>{b.text}</Text>;
  return (
    <View style={{ opacity: b.releaseAt ? 0.65 : 1 }}>
      <View style={{ flexDirection: 'row' }}>
        {b.kind === 'check' ? (
          <Pressable accessibilityRole="checkbox" accessibilityState={{ checked: b.done }} accessibilityLabel={b.text} disabled={!onCheck} onPress={onCheck} hitSlop={8} style={{ width: 34, height: ROW, justifyContent: 'center' }}>
            <View style={{ width: 23, height: 23, borderRadius: 5, borderWidth: 2.2, borderColor: ink, alignItems: 'center', justifyContent: 'center' }}>{b.done ? <Icon name="check" size={17} color={ink} /> : null}</View>
          </Pressable>
        ) : null}
        <Pressable accessibilityRole="button" accessibilityLabel={`${who}: ${b.text || b.kind}`} accessibilityHint="Opens this note" disabled={!onPress} onPress={onPress} style={{ flex: 1 }}>
          {b.kind === 'doodle' ? <View style={{ aspectRatio: 1, width: '100%' }}><Strokes strokes={b.data?.strokes ?? []} size="100%" dark={t.dark} /></View>
            : b.kind === 'photo' ? <View style={{ paddingVertical: 10 }}><Photo block={b} />{b.text ? words : null}</View> : words}
        </Pressable>
      </View>
      {b.releaseAt ? <T k="small" c={t.ink}>Only you see this until {when(b.releaseAt)}</T> : null}
    </View>
  );
}
