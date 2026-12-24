import { useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { PadSheet, Pick, Screen, T, tap, useTheme } from '../components/ui';
import { say, useStore } from '../lib/store';
import { BOARDS, FONTS, PAPERS, ROW, THEMES } from '../lib/theme';

const H = ({ children }: { children: string }) => <T k="head" style={{ marginTop: 22, marginBottom: 10 }}>{children}</T>;

export default function Style() {
  const { snap, act, local, set } = useStore();
  const t = useTheme();
  const [error, setError] = useState('');
  if (!snap) return <Screen title="Theme"><T>Open a pad first.</T></Screen>;
  const use = (key: string, o: { id: string }) => {
    setError(''); act('set_pad', { p_pad: snap.pad.id, p_key: key, p_value: o.id }).catch((e) => setError(say(e)));
  };
  return (
    <Screen title="Theme, paper, handwriting">
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 12 }}>
        {THEMES.map((x) => (
          <Pressable key={x.id} accessibilityRole="radio" accessibilityLabel={x.name} accessibilityState={{ checked: snap.pad.theme === x.id }} onPress={() => { tap(); use('theme', x); }}
            style={{ width: '47%', flexGrow: 1, backgroundColor: x.desk, borderRadius: 14, padding: 12, borderWidth: 3, borderColor: snap.pad.theme === x.id ? t.text : t.rule }}>
            <PadSheet small theme={x} paper={snap.pad.paper}><View style={{ height: ROW * 2, paddingHorizontal: 10 }}><Text style={{ fontFamily: 'Gaegu_700Bold', fontSize: 21, lineHeight: ROW, color: x.mine }}>Me</Text><Text style={{ fontFamily: 'Gaegu_700Bold', fontSize: 21, lineHeight: ROW, color: x.theirs }}>and you</Text></View></PadSheet>
            <T k="strong" c={x.text} style={{ marginTop: 8 }}>{x.name}</T>
          </Pressable>
        ))}
      </View>
      {error ? <T center>{error}</T> : null}
      <H>Paper</H><View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>{PAPERS.map((x) => <Pick key={x.id} label={x.name} on={snap.pad.paper === x.id} onPress={() => use('paper', x)} />)}</View>
      <H>Handwriting</H><View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>{FONTS.map((x) => <Pick key={x.id} label={x.name} on={snap.pad.font === x.id} onPress={() => use('font', x)} />)}</View>
      <H>Tic-tac-toe pieces</H><View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>{BOARDS.map((x) => <Pick key={x.id} label={`${x.name} ${x.x}${x.o}`} on={local.board === x.id} onPress={() => set({ board: x.id })} />)}</View>
      <T k="small" style={{ marginTop: 18 }}>Theme, paper and handwriting change for both of you. Game pieces change only on your iPhone.</T>
    </Screen>
  );
}
