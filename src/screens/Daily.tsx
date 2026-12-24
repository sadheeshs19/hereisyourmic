import { ScrollView, Share, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { arabicNumber, byRef, dailyFor, SOURCES, type Passage } from '../data/daily';
import { useStore } from '../lib/store';
import type { Ymd } from '../lib/times';
import type { Open } from '../nav';
import { FONT } from '../theme';
import { Button, IconBtn, T, useTheme } from '../ui';

export function PassageView({ p, title }: { p: Passage; title?: string }) {
  const t = useTheme();
  const { s, update } = useStore();
  const saved = s.saved.includes(p.ref);
  const first = Number(p.ref.split(':')[1].split('-')[0]);
  const long = p.ar.join(' ').length > 260;
  return (
    <View style={{ marginTop: 28 }}>
      <View style={{ flexDirection: 'row', alignItems: 'center' }}>
        <View style={{ flex: 1 }}>
          {title ? <T k="head">{title}</T> : null}
          <T k="small">{`${p.surah} ${p.ref}`}</T>
        </View>
        <IconBtn name="heart" label={saved ? 'Remove from saved' : 'Save'} fill={saved} color={saved ? t.accent : t.ink} onPress={() => update((o) => ({ saved: saved ? o.saved.filter((r) => r !== p.ref) : [p.ref, ...o.saved] }))} />
        <IconBtn name="share" label="Share" onPress={() => void Share.share({ message: `${p.ar.join(' ')}\n\n${p.en.join(' ')}\n\nQuran ${p.ref}, translation: ${SOURCES.english}` }).catch(() => {})} />
      </View>
      <T c={t.ink} style={{ fontFamily: FONT.quran, fontSize: long ? 23 : 28, lineHeight: long ? 50 : 60, textAlign: 'right', writingDirection: 'rtl', marginTop: 10 }}>
        {p.ar.map((v, i) => `${v} \u06DD${arabicNumber(first + i)}`).join(' ')}
      </T>
      <T c={t.ink} style={{ marginTop: 14, fontSize: 17, lineHeight: 27 }}>{p.en.join(' ')}</T>
    </View>
  );
}

export function Daily({ ymd, open }: { ymd: Ymd; open: Open }) {
  const t = useTheme();
  const inset = useSafeAreaInsets();
  const { s } = useStore();
  const { verse, dua } = dailyFor(ymd);
  return (
    <ScrollView style={{ flex: 1, backgroundColor: t.page }} contentContainerStyle={{ paddingTop: inset.top + 18, paddingHorizontal: 22, paddingBottom: 40 }}>
      <T k="title">Today’s reading</T>
      <PassageView p={verse} title="Verse" />
      <View style={{ height: 1, backgroundColor: t.line, marginTop: 30 }} />
      <PassageView p={dua} title="Dua from the Quran" />
      {s.saved.length ? <Button quiet title={`Saved passages (${s.saved.length})`} onPress={() => open({ name: 'saved' })} style={{ marginTop: 20 }} /> : null}
      <T k="small" style={{ marginTop: 24 }}>English by Marmaduke Pickthall, 1930. A translation gives the meaning only, and a single verse is best read with the verses around it.</T>
    </ScrollView>
  );
}
export function Saved() {
  const { s } = useStore();
  const items = s.saved.map(byRef).filter((p): p is Passage => !!p);
  return items.length ? <>{items.map((p) => <PassageView key={p.ref} p={p} />)}</> : <T style={{ marginTop: 20 }}>Tap the heart on a verse or dua to keep it here.</T>;
}
