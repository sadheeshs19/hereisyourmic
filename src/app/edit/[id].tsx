import { router, useLocalSearchParams } from 'expo-router';
import { useMemo, useState } from 'react';
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Btn, Card, Chip, Field, Header, SectionTitle, s as ui } from '@/components/ui';
import { addDays, daysBetween, pretty } from '@/lib/dates';
import { uid } from '@/lib/id';
import { fmt, lineTotal, parseNum, totals } from '@/lib/money';
import { useStore } from '@/lib/store';
import { C, F } from '@/lib/theme';
import type { Doc, LineItem } from '@/lib/types';

const DUE_PRESETS = [
  [0, 'On receipt'],
  [7, '7 days'],
  [14, '14 days'],
  [30, '30 days'],
] as const;

export default function Edit() {
  const { id, first } = useLocalSearchParams<{ id: string; first?: string }>();
  const store = useStore();
  const insets = useSafeAreaInsets();
  const [doc, setDoc] = useState<Doc>(() => {
    if (id === 'new-invoice') return store.newDoc('invoice');
    if (id === 'new-estimate') return store.newDoc('estimate');
    return store.getDoc(id) ?? store.newDoc('invoice');
  });
  const [taxText, setTaxText] = useState(doc.taxRate ? String(doc.taxRate) : '');
  const [discText, setDiscText] = useState(doc.discount ? String(doc.discount) : '');
  const cur = store.business?.currency ?? 'USD';
  const t = useMemo(() => totals(doc), [doc]);
  const isNew = !store.getDoc(doc.id);
  const kindWord = doc.kind === 'invoice' ? 'invoice' : 'estimate';
  const dueDays = daysBetween(doc.issueDate, doc.dueDate);

  const up = (patch: Partial<Doc>) => setDoc((d) => ({ ...d, ...patch }));
  const upClient = (k: keyof Doc['client']) => (v: string) => setDoc((d) => ({ ...d, client: { ...d.client, [k]: v }, clientId: k === 'name' ? null : d.clientId }));
  const upItem = (itemId: string, patch: Partial<LineItem>) => setDoc((d) => ({ ...d, items: d.items.map((i) => (i.id === itemId ? { ...i, ...patch } : i)) }));

  const canSave = doc.client.name.trim().length > 0 && doc.items.some((i) => i.name.trim());

  const save = () => {
    let clientId = doc.clientId;
    if (!clientId && doc.client.name.trim()) {
      const match = store.clients.find((c) => c.name.trim().toLowerCase() === doc.client.name.trim().toLowerCase());
      clientId = store.saveClient({ ...doc.client, id: match?.id ?? null }).id;
    }
    const items = doc.items.filter((i) => i.name.trim() || i.rate);
    const saved = store.saveDoc({ ...doc, clientId, items: items.length ? items : doc.items });
    router.replace({ pathname: '/doc/[id]', params: { id: saved.id, ...(first ? { first: '1' } : {}) } });
  };

  return (
    <KeyboardAvoidingView style={{ flex: 1, backgroundColor: C.paper }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <Header
        title={isNew ? `New ${kindWord}` : `Edit ${doc.number}`}
        sub={first ? 'Who is it for, and what did you do?' : undefined}
        back={!first}
        right={<Text style={st.number}>{doc.number}</Text>}
      />
      <ScrollView contentContainerStyle={{ padding: 20, paddingTop: 4, paddingBottom: 140 }} keyboardShouldPersistTaps="handled">
        <SectionTitle>{doc.kind === 'invoice' ? 'Bill to' : 'Prepared for'}</SectionTitle>
        {store.clients.length ? (
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8, paddingBottom: 12 }}>
            {store.clients.slice(0, 12).map((c) => (
              <Chip
                key={c.id}
                label={c.name}
                active={doc.clientId === c.id}
                onPress={() => up({ clientId: c.id, client: { name: c.name, email: c.email, phone: c.phone, address: c.address } })}
              />
            ))}
          </ScrollView>
        ) : null}
        <Field label="Client name" value={doc.client.name} onChangeText={upClient('name')} placeholder="Harbor Street Bakery" />
        <Field label="Client email" value={doc.client.email} onChangeText={upClient('email')} placeholder="Optional" keyboardType="email-address" autoCapitalize="none" />
        <Field label="Client address" value={doc.client.address} onChangeText={upClient('address')} placeholder="Optional" multiline />

        <SectionTitle>Items</SectionTitle>
        {doc.items.map((item, idx) => (
          <ItemRow
            key={item.id}
            item={item}
            index={idx}
            currency={cur}
            canRemove={doc.items.length > 1}
            onChange={(p) => upItem(item.id, p)}
            onRemove={() => setDoc((d) => ({ ...d, items: d.items.filter((i) => i.id !== item.id) }))}
          />
        ))}
        <Pressable style={st.addItem} onPress={() => setDoc((d) => ({ ...d, items: [...d.items, { id: uid(), name: '', detail: '', qty: 1, rate: 0 }] }))}>
          <Text style={st.addItemText}>+ Add another item</Text>
        </Pressable>

        <SectionTitle>{doc.kind === 'invoice' ? 'Payment due' : 'Valid for'}</SectionTitle>
        <View style={st.chips}>
          {DUE_PRESETS.map(([n, l]) => (
            <Chip key={n} label={doc.kind === 'estimate' && n === 0 ? 'Today only' : l} active={dueDays === n} onPress={() => up({ dueDate: addDays(doc.issueDate, n) })} />
          ))}
        </View>
        <Text style={st.dueNote}>
          Dated {pretty(doc.issueDate)} · {doc.kind === 'invoice' ? 'due' : 'valid until'} {pretty(doc.dueDate)}
        </Text>

        <SectionTitle>Tax and discount</SectionTitle>
        <View style={{ flexDirection: 'row', gap: 12 }}>
          <View style={{ flex: 1 }}>
            <Field
              label="Tax %"
              value={taxText}
              onChangeText={(v) => {
                setTaxText(v);
                up({ taxRate: parseNum(v) });
              }}
              placeholder="0"
              keyboardType="decimal-pad"
            />
          </View>
          <View style={{ flex: 1 }}>
            <Field
              label={doc.discountType === 'percent' ? 'Discount %' : `Discount ${cur}`}
              value={discText}
              onChangeText={(v) => {
                setDiscText(v);
                up({ discount: parseNum(v) });
              }}
              placeholder="0"
              keyboardType="decimal-pad"
            />
          </View>
        </View>
        <View style={[st.chips, { marginTop: -4 }]}>
          <Chip label="Discount as %" active={doc.discountType === 'percent'} onPress={() => up({ discountType: 'percent' })} />
          <Chip label="Discount as amount" active={doc.discountType === 'amount'} onPress={() => up({ discountType: 'amount' })} />
        </View>

        <SectionTitle>Notes</SectionTitle>
        <Field label="Shown at the bottom" value={doc.notes} onChangeText={(v) => up({ notes: v })} multiline placeholder="Thank you for your business." />

        <Card style={{ marginTop: 8 }}>
          <Line label="Subtotal" value={fmt(t.subtotal, cur)} />
          {t.discount ? <Line label="Discount" value={`−${fmt(t.discount, cur)}`} /> : null}
          {doc.taxRate ? <Line label={`Tax (${doc.taxRate}%)`} value={fmt(t.tax, cur)} /> : null}
          <View style={st.totalRow}>
            <Text style={st.totalLabel}>{doc.kind === 'invoice' ? 'Amount due' : 'Total'}</Text>
            <Text style={st.totalValue}>{fmt(t.total, cur)}</Text>
          </View>
        </Card>
      </ScrollView>
      <View style={[st.bottom, { paddingBottom: insets.bottom + 12 }]}>
        <Btn label={canSave ? `Preview ${kindWord}` : 'Add a client and one item'} onPress={save} disabled={!canSave} />
      </View>
    </KeyboardAvoidingView>
  );
}

function Line({ label, value }: { label: string; value: string }) {
  return (
    <View style={st.line}>
      <Text style={st.lineLabel}>{label}</Text>
      <Text style={st.lineValue}>{value}</Text>
    </View>
  );
}

function ItemRow({
  item,
  index,
  currency,
  canRemove,
  onChange,
  onRemove,
}: {
  item: LineItem;
  index: number;
  currency: string;
  canRemove: boolean;
  onChange: (p: Partial<LineItem>) => void;
  onRemove: () => void;
}) {
  const [qty, setQty] = useState(String(item.qty || ''));
  const [rate, setRate] = useState(item.rate ? String(item.rate) : '');
  return (
    <Card style={{ marginBottom: 10, padding: 14 }}>
      <View style={st.itemHead}>
        <Text style={st.itemNo}>Item {index + 1}</Text>
        {canRemove ? (
          <Pressable hitSlop={10} onPress={onRemove}>
            <Text style={st.remove}>Remove</Text>
          </Pressable>
        ) : null}
      </View>
      <TextInput style={[ui.input, st.itemName]} value={item.name} onChangeText={(v) => onChange({ name: v })} placeholder="What did you do or sell?" placeholderTextColor={C.ink3} />
      <TextInput style={[ui.input, { marginTop: 8, fontSize: 14, minHeight: 42 }]} value={item.detail} onChangeText={(v) => onChange({ detail: v })} placeholder="Details (optional)" placeholderTextColor={C.ink3} multiline />
      <View style={{ flexDirection: 'row', gap: 10, marginTop: 8, alignItems: 'center' }}>
        <View style={{ width: 86 }}>
          <Text style={st.mini}>Qty / hours</Text>
          <TextInput
            style={ui.input}
            value={qty}
            onChangeText={(v) => {
              setQty(v);
              onChange({ qty: parseNum(v) });
            }}
            keyboardType="decimal-pad"
            placeholder="1"
            placeholderTextColor={C.ink3}
          />
        </View>
        <View style={{ flex: 1 }}>
          <Text style={st.mini}>Price each</Text>
          <TextInput
            style={ui.input}
            value={rate}
            onChangeText={(v) => {
              setRate(v);
              onChange({ rate: parseNum(v) });
            }}
            keyboardType="decimal-pad"
            placeholder="0.00"
            placeholderTextColor={C.ink3}
          />
        </View>
        <View style={{ alignItems: 'flex-end', minWidth: 80 }}>
          <Text style={st.mini}>Amount</Text>
          <Text style={st.itemTotal}>{fmt(lineTotal(item), currency)}</Text>
        </View>
      </View>
    </Card>
  );
}

const st = StyleSheet.create({
  number: { fontFamily: F.sansBold, fontSize: 13, color: C.ink3 },
  addItem: { borderWidth: 1.5, borderStyle: 'dashed', borderColor: C.line, borderRadius: 14, height: 50, alignItems: 'center', justifyContent: 'center' },
  addItemText: { fontFamily: F.sansBold, fontSize: 15, color: C.ink2 },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 10 },
  dueNote: { fontFamily: F.sans, fontSize: 13, color: C.ink3 },
  line: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 4 },
  lineLabel: { fontFamily: F.sans, fontSize: 15, color: C.ink2 },
  lineValue: { fontFamily: F.sansMed, fontSize: 15, color: C.ink },
  totalRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline', borderTopWidth: 1.5, borderTopColor: C.ink, marginTop: 8, paddingTop: 10 },
  totalLabel: { fontFamily: F.sansBold, fontSize: 16, color: C.ink },
  totalValue: { fontFamily: F.serif, fontSize: 26, color: C.stamp },
  bottom: { paddingHorizontal: 20, paddingTop: 10, backgroundColor: C.paper, borderTopWidth: 1, borderTopColor: C.line },
  itemHead: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 8 },
  itemNo: { fontFamily: F.sansBold, fontSize: 12, letterSpacing: 0.6, textTransform: 'uppercase', color: C.ink3 },
  remove: { fontFamily: F.sansMed, fontSize: 13, color: C.stamp },
  itemName: { fontFamily: F.sansMed },
  mini: { fontFamily: F.sans, fontSize: 11, color: C.ink3, marginBottom: 4 },
  itemTotal: { fontFamily: F.sansBold, fontSize: 15, color: C.ink, paddingVertical: 13 },
});
