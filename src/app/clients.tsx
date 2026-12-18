import { useMemo, useState } from 'react';
import { FlatList, Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Btn, Card, Field, Header } from '@/components/ui';
import { confirm } from '@/lib/confirm';
import { fmt, totals } from '@/lib/money';
import { emptyParty, useStore } from '@/lib/store';
import { C, F } from '@/lib/theme';
import type { Client } from '@/lib/types';

export default function Clients() {
  const insets = useSafeAreaInsets();
  const { clients, docs, saveClient, deleteClient, business } = useStore();
  const [editing, setEditing] = useState<(Partial<Client> & typeof emptyParty) | null>(null);
  const cur = business?.currency ?? 'USD';

  const owed = useMemo(() => {
    const m: Record<string, { owed: number; count: number }> = {};
    for (const d of docs) {
      if (!d.clientId) continue;
      m[d.clientId] ??= { owed: 0, count: 0 };
      m[d.clientId].count += 1;
      if (d.kind === 'invoice' && d.status === 'sent') m[d.clientId].owed += totals(d).total;
    }
    return m;
  }, [docs]);

  if (editing) {
    const set = (k: keyof typeof emptyParty) => (v: string) => setEditing((e) => (e ? { ...e, [k]: v } : e));
    return (
      <View style={{ flex: 1, backgroundColor: C.paper }}>
        <Header title={editing.id ? 'Edit client' : 'New client'} />
        <View style={{ padding: 20 }}>
          <Field label="Name" value={editing.name} onChangeText={set('name')} autoFocus />
          <Field label="Email" value={editing.email} onChangeText={set('email')} keyboardType="email-address" autoCapitalize="none" />
          <Field label="Phone" value={editing.phone} onChangeText={set('phone')} keyboardType="phone-pad" />
          <Field label="Address" value={editing.address} onChangeText={set('address')} multiline />
          <Btn
            label="Save client"
            disabled={!editing.name.trim()}
            onPress={() => {
              saveClient({ ...editing, id: editing.id ?? null });
              setEditing(null);
            }}
          />
          <Btn label="Cancel" kind="ghost" onPress={() => setEditing(null)} style={{ marginTop: 6 }} />
          {editing.id ? (
            <Btn
              label="Delete client"
              kind="ghost"
              onPress={() =>
                confirm('Delete this client?', 'Their invoices stay.', 'Delete', () => {
                  deleteClient(editing.id!);
                  setEditing(null);
                })
              }
            />
          ) : null}
        </View>
      </View>
    );
  }

  return (
    <View style={{ flex: 1, backgroundColor: C.paper }}>
      <Header title="Clients" right={<Btn small label="+ Add" onPress={() => setEditing({ ...emptyParty })} />} />
      <FlatList
        data={clients}
        keyExtractor={(c) => c.id}
        contentContainerStyle={{ padding: 20, paddingBottom: insets.bottom + 30 }}
        ItemSeparatorComponent={() => <View style={{ height: 10 }} />}
        ListEmptyComponent={<Text style={st.empty}>Clients you invoice are saved here automatically.</Text>}
        renderItem={({ item }) => {
          const o = owed[item.id];
          return (
            <Pressable onPress={() => setEditing({ ...item })}>
              <Card>
                <View style={st.row}>
                  <Text style={st.name}>{item.name}</Text>
                  {o?.owed ? <Text style={st.owed}>{fmt(o.owed, cur)} owed</Text> : null}
                </View>
                <Text style={st.meta}>
                  {[item.email, `${o?.count ?? 0} ${o?.count === 1 ? 'document' : 'documents'}`].filter(Boolean).join(' · ')}
                </Text>
              </Card>
            </Pressable>
          );
        }}
      />
    </View>
  );
}

const st = StyleSheet.create({
  row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline', gap: 10 },
  name: { fontFamily: F.sansBold, fontSize: 16, color: C.ink, flex: 1 },
  owed: { fontFamily: F.sansBold, fontSize: 14, color: C.amber },
  meta: { fontFamily: F.sans, fontSize: 13, color: C.ink3, marginTop: 4 },
  empty: { fontFamily: F.sans, fontSize: 15, color: C.ink2, textAlign: 'center', marginTop: 30 },
});
