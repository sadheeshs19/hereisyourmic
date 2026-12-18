import { StyleSheet, Text, View } from 'react-native';

import { C, F } from '@/lib/theme';

// A small paper "invoice slip" drawing used on the welcome and paywall screens.
export function Slip({ paid = true, amount = '$1,240.00', who = 'Harbor Street Bakery' }: { paid?: boolean; amount?: string; who?: string }) {
  return (
    <View style={st.wrap}>
      <View style={st.slip}>
        <View style={st.row}>
          <Text style={st.title}>Invoice</Text>
          <Text style={st.no}>INV-0042</Text>
        </View>
        <View style={st.bar} />
        <Text style={st.label}>BILL TO</Text>
        <Text style={st.who}>{who}</Text>
        <View style={{ height: 14 }} />
        {['Brand photography', 'Menu design', 'Print setup'].map((t, i) => (
          <View key={t} style={st.line}>
            <View style={[st.ph, { width: [120, 96, 84][i] }]} />
            <View style={[st.ph, { width: 44 }]} />
          </View>
        ))}
        <View style={st.perf} />
        <View style={st.row}>
          <Text style={st.dueLabel}>{paid ? 'Total paid' : 'Amount due'}</Text>
          <Text style={st.amount}>{amount}</Text>
        </View>
      </View>
      {paid ? (
        <View style={st.stamp}>
          <Text style={st.stampText}>PAID</Text>
        </View>
      ) : null}
    </View>
  );
}

const st = StyleSheet.create({
  wrap: { alignItems: 'center', justifyContent: 'center' },
  slip: {
    width: 264,
    backgroundColor: C.card,
    borderRadius: 14,
    padding: 20,
    transform: [{ rotate: '-3deg' }],
    shadowColor: '#3A2E1F',
    shadowOpacity: 0.16,
    shadowRadius: 24,
    shadowOffset: { width: 0, height: 14 },
    elevation: 8,
  },
  row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline' },
  title: { fontFamily: F.serif, fontSize: 26, color: C.stamp },
  no: { fontFamily: F.sansBold, fontSize: 12, color: C.ink3 },
  bar: { width: 36, height: 3, backgroundColor: C.stamp, marginVertical: 12 },
  label: { fontFamily: F.sansBold, fontSize: 9, letterSpacing: 1.4, color: C.ink3 },
  who: { fontFamily: F.sansBold, fontSize: 14, color: C.ink, marginTop: 2 },
  line: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 7, borderBottomWidth: 1, borderBottomColor: '#EEE7DC' },
  ph: { height: 7, borderRadius: 4, backgroundColor: '#E6DED1' },
  perf: { borderTopWidth: 1.5, borderStyle: 'dashed', borderColor: C.line, marginVertical: 14 },
  dueLabel: { fontFamily: F.sansMed, fontSize: 13, color: C.ink2 },
  amount: { fontFamily: F.serifBold, fontSize: 22, color: C.ink },
  stamp: {
    position: 'absolute',
    right: 10,
    top: 96,
    borderWidth: 3.5,
    borderColor: C.stamp,
    borderRadius: 10,
    paddingHorizontal: 14,
    paddingVertical: 2,
    transform: [{ rotate: '-16deg' }],
    backgroundColor: 'rgba(255,253,248,0.6)',
  },
  stampText: { fontFamily: F.serifBold, fontSize: 34, color: C.stamp, letterSpacing: 4 },
});
