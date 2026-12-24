import { StyleSheet, Text, View } from 'react-native';

import { pretty } from '@/lib/dates';
import { fmt, lineTotal, totals } from '@/lib/money';
import { C, F } from '@/lib/theme';
import type { Business, Doc } from '@/lib/types';

// A light drawing of an invoice, used where a full PDF preview would be too heavy:
// the welcome demo, the first-invoice reveal, the design picker and the plans screen.
// It follows the same layouts as src/lib/html.ts. Change both together.
export function InvoiceArt({ doc, business, width, paid }: { doc: Doc; business: Business; width: number; paid?: boolean }) {
  const k = width / 306;
  const z = (n: number) => n * k;
  const cur = business.currency;
  const t = totals(doc);
  const a = doc.accent;
  const word = doc.kind === 'invoice' ? 'Invoice' : 'Estimate';
  const total = fmt(t.total, cur);
  const tx = (size: number, color: string = C.ink, font: string = F.sans) => ({ fontFamily: font, fontSize: z(size), lineHeight: z(size * 1.35), color });
  const contact = [business.address, business.email].filter(Boolean).join('\n');
  const items = doc.items.filter((i) => i.name.trim() || i.rate).slice(0, 5);
  const tpl = doc.template;

  const from = (fg: string, soft: string, big = 9) => (
    <View style={{ flexShrink: 1 }}>
      <Text allowFontScaling={false} numberOfLines={2} style={tx(big, fg, F.sansBold)}>{business.name || 'Your business'}</Text>
      {contact ? <Text allowFontScaling={false} numberOfLines={4} style={tx(6, soft)}>{contact}</Text> : null}
    </View>
  );
  const meta = (fg: string, soft: string, right = true) => (
    <View style={{ alignItems: right ? 'flex-end' : 'flex-start' }}>
      <Text allowFontScaling={false} style={tx(6.5, fg, F.sansBold)}>{doc.number}</Text>
      <Text allowFontScaling={false} style={tx(6, soft)}>{pretty(doc.issueDate)}</Text>
      <Text allowFontScaling={false} style={tx(6, soft)}>{`Due ${pretty(doc.dueDate)}`}</Text>
    </View>
  );
  const billTo = (
    <View style={{ minHeight: z(22) }}>
      <Text allowFontScaling={false} style={tx(6, C.ink3)}>Bill to</Text>
      <Text allowFontScaling={false} numberOfLines={1} style={tx(8.5, C.ink, F.sansBold)}>{doc.client.name || ' '}</Text>
    </View>
  );
  const pay = doc.kind === 'invoice' && tpl !== 'column' ? business.paymentInfo.trim() : '';
  const foot = (
    <View style={{ flexDirection: 'row', gap: z(14), marginTop: z(20) }}>
      {[
        ['How to pay', pay],
        ['Notes', doc.notes],
      ].map(([l, v]) =>
        v ? (
          <View key={l} style={{ flex: 1 }}>
            <Text allowFontScaling={false} style={tx(6, C.ink3)}>{l}</Text>
            <Text allowFontScaling={false} numberOfLines={3} style={tx(6.5, C.ink)}>{v}</Text>
          </View>
        ) : null,
      )}
    </View>
  );
  const ruled = tpl === 'ledger';
  const table = (
    <View style={{ marginTop: z(12) }}>
      <View style={[st.row, { paddingVertical: z(3), borderBottomWidth: ruled ? 0 : z(0.8), borderColor: C.ink }, ruled && { backgroundColor: a, paddingHorizontal: z(4) }]}>
        <Text allowFontScaling={false} style={tx(6, ruled ? '#fff' : C.ink3, F.sansMed)}>Description</Text>
        <Text allowFontScaling={false} style={tx(6, ruled ? '#fff' : C.ink3, F.sansMed)}>Amount</Text>
      </View>
      {items.map((i) => (
        <View key={i.id} style={[st.row, { paddingVertical: z(4.5), borderBottomWidth: z(0.5), borderColor: ruled ? '#C6D2DD' : '#DDE5EC' }, ruled && { borderLeftWidth: z(0.5), borderRightWidth: z(0.5), paddingHorizontal: z(4) }]}>
          <Text allowFontScaling={false} numberOfLines={1} style={[tx(7, C.ink, F.sansMed), { flexShrink: 1 }]}>{i.name || 'Item'}</Text>
          <Text allowFontScaling={false} style={tx(7, C.ink, F.sansBold)}>{fmt(lineTotal(i), cur)}</Text>
        </View>
      ))}
      <View style={[st.row, { marginTop: z(8), alignSelf: 'flex-end', gap: z(14), alignItems: 'baseline' }]}>
        <Text allowFontScaling={false} style={tx(7.5, C.ink2, F.sansMed)}>{paid ? 'Paid' : 'Amount due'}</Text>
        <Text allowFontScaling={false} style={tx(12, a, F.display)}>{total}</Text>
      </View>
    </View>
  );

  let body;
  if (tpl === 'column') {
    body = (
      <View style={{ flex: 1, flexDirection: 'row' }}>
        <View style={{ width: z(94), backgroundColor: a, padding: z(12), paddingTop: z(20) }}>{from('#fff', 'rgba(255,255,255,0.8)', 10)}</View>
        <View style={{ flex: 1, padding: z(16), paddingTop: z(20) }}>
          <Text allowFontScaling={false} style={[tx(17, a, F.display), { marginBottom: z(4) }]}>{word}</Text>
          {meta(C.ink, C.ink3, false)}
          <View style={{ height: z(10) }} />
          {billTo}
          {table}
          {foot}
        </View>
      </View>
    );
  } else {
    let head;
    if (tpl === 'band' || tpl === 'ink') {
      const ink = tpl === 'ink';
      head = (
        <>
          <View style={{ backgroundColor: ink ? '#101820' : a, margin: z(-20), marginBottom: z(14), padding: z(20), borderBottomWidth: ink ? z(3) : 0, borderColor: a }}>
            {ink ? <Text allowFontScaling={false} style={[tx(22, '#fff'), { fontFamily: 'Georgia', fontStyle: 'italic', marginBottom: z(6) }]}>{word}</Text> : null}
            <View style={[st.row, { gap: z(12) }]}>
              {from('#fff', 'rgba(255,255,255,0.78)')}
              <View style={{ alignItems: 'flex-end' }}>
                {ink ? null : <Text allowFontScaling={false} style={tx(17, '#fff', F.display)}>{word}</Text>}
                {meta('#fff', 'rgba(255,255,255,0.78)')}
              </View>
            </View>
          </View>
          {billTo}
        </>
      );
    } else if (tpl === 'headline') {
      head = (
        <>
          <Text allowFontScaling={false} style={tx(7.5, C.ink2, F.sansBold)}>{paid ? 'Paid' : 'Amount due'}</Text>
          <Text allowFontScaling={false} numberOfLines={1} adjustsFontSizeToFit style={[tx(33, a, F.displayHeavy), { letterSpacing: z(-1.2), lineHeight: z(38) }]}>{total}</Text>
          <Text allowFontScaling={false} style={tx(8.5, C.ink, F.sansBold)}>{`Please pay by ${pretty(doc.dueDate)}`}</Text>
          <View style={{ height: z(1.5), backgroundColor: a, marginVertical: z(11) }} />
          <View style={[st.row, { gap: z(10) }]}>
            <View style={{ flex: 1 }}>{billTo}</View>
            <View style={{ flex: 1 }}>{from(C.ink, C.ink3, 8)}</View>
            {meta(C.ink, C.ink3)}
          </View>
        </>
      );
    } else if (tpl === 'ledger') {
      const cell = { flex: 1, padding: z(6) };
      head = (
        <>
          <Text allowFontScaling={false} style={[tx(17, a, F.display), { marginBottom: z(6) }]}>{word}</Text>
          <View style={{ flexDirection: 'row', borderWidth: z(0.8), borderColor: a }}>
            <View style={cell}>{from(C.ink, C.ink3, 8)}</View>
            <View style={[cell, { borderLeftWidth: z(0.5), borderColor: a }]}>{billTo}</View>
            <View style={[cell, { borderLeftWidth: z(0.5), borderColor: a }]}>{meta(C.ink, C.ink3, false)}</View>
          </View>
        </>
      );
    } else {
      head = (
        <>
          <View style={[st.row, { gap: z(12) }]}>
            {from(C.ink, C.ink3)}
            <View style={{ alignItems: 'flex-end' }}>
              <Text allowFontScaling={false} style={tx(17, a, F.display)}>{word}</Text>
              {meta(C.ink, C.ink3)}
            </View>
          </View>
          <View style={{ height: z(1.6), width: z(32), backgroundColor: a, marginVertical: z(11) }} />
          {billTo}
        </>
      );
    }
    body = (
      <View style={{ flex: 1, padding: z(20) }}>
        {head}
        {table}
        {foot}
      </View>
    );
  }

  return (
    <View
      accessible
      accessibilityLabel={`${word} ${doc.number} for ${doc.client.name || 'your client'}, ${total}`}
      style={{ width, height: z(396), backgroundColor: '#fff', borderRadius: Math.max(3, z(6)), overflow: 'hidden' }}>
      {body}
      {paid ? (
        <View style={[st.stamp, { right: z(20), bottom: z(38), borderWidth: z(3), borderRadius: z(7), paddingHorizontal: z(12), paddingVertical: z(1) }]}>
          <Text allowFontScaling={false} style={tx(24, C.mintDeep, F.displayHeavy)}>Paid</Text>
        </View>
      ) : null}
    </View>
  );
}

const st = StyleSheet.create({
  row: { flexDirection: 'row', justifyContent: 'space-between' },
  stamp: { position: 'absolute', transform: [{ rotate: '-12deg' }], borderColor: C.mintDeep, backgroundColor: 'rgba(217,246,235,0.92)' },
});
