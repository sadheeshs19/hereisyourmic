import { router } from 'expo-router';
import { useMemo, useState } from 'react';
import { FlatList, Modal, Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Btn, Chip, Pill, tap } from '@/components/ui';
import { pretty, today } from '@/lib/dates';
import { fmt, totals } from '@/lib/money';
import { usePro } from '@/lib/pro';
import { isOverdue, statusLabel, useStore } from '@/lib/store';
import { C, F } from '@/lib/theme';
import type { Doc } from '@/lib/types';

type Tab = 'all' | 'unpaid' | 'paid' | 'estimates';

export default function Home() {
  const insets = useSafeAreaInsets();
  const { docs, business } = useStore();
  const { isPro } = usePro();
  const [tab, setTab] = useState<Tab>('all');
  const [newOpen, setNewOpen] = useState(false);
  const cur = business?.currency ?? 'USD';

  const summary = useMemo(() => {
    const monthAgo = Date.now() - 30 * 86400000;
    let outstanding = 0;
    let overdue = 0;
    let paid30 = 0;
    for (const d of docs) {
      if (d.kind !== 'invoice') continue;
      const t = totals(d).total;
      if (d.status === 'sent') {
        outstanding += t;
        if (isOverdue(d)) overdue += t;
      }
      if (d.status === 'paid' && (d.paidAt ?? 0) >= monthAgo) paid30 += t;
    }
    return { outstanding, overdue, paid30 };
  }, [docs]);

  const list = useMemo(() => {
    return docs.filter((d) => {
      if (tab === 'estimates') return d.kind === 'estimate';
      if (tab === 'unpaid') return d.kind === 'invoice' && (d.status === 'sent' || d.status === 'draft');
      if (tab === 'paid') return d.kind === 'invoice' && d.status === 'paid';
      return true;
    });
  }, [docs, tab]);

  const create = (kind: 'invoice' | 'estimate') => {
    setNewOpen(false);
    router.push({ pathname: '/edit/[id]', params: { id: kind === 'invoice' ? 'new-invoice' : 'new-estimate' } });
  };

  return (
    <View style={{ flex: 1, backgroundColor: C.paper }}>
      <FlatList
        data={list}
        keyExtractor={(d) => d.id}
        contentContainerStyle={{ paddingHorizontal: 20, paddingTop: insets.top + 12, paddingBottom: insets.bottom + 120 }}
        ListHeaderComponent={
          <View>
            <View style={st.top}>
              <Text style={st.brand}>Quillbill</Text>
              <View style={{ flexDirection: 'row', gap: 16 }}>
                <Pressable hitSlop={10} onPress={() => router.push('/clients')}>
                  <Text style={st.link}>Clients</Text>
                </Pressable>
                <Pressable hitSlop={10} onPress={() => router.push('/settings')}>
                  <Text style={st.link}>Settings</Text>
                </Pressable>
              </View>
            </View>
            <View style={st.hero}>
              <Text style={st.heroLabel}>Waiting to be paid</Text>
              <Text style={st.heroAmount}>{fmt(summary.outstanding, cur)}</Text>
              <View style={st.heroRow}>
                <View style={{ flex: 1 }}>
                  <Text style={st.heroSmallLabel}>Overdue</Text>
                  <Text style={[st.heroSmall, summary.overdue > 0 && { color: '#FFB4A3' }]}>{fmt(summary.overdue, cur)}</Text>
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={st.heroSmallLabel}>Paid, last 30 days</Text>
                  <Text style={st.heroSmall}>{fmt(summary.paid30, cur)}</Text>
                </View>
              </View>
            </View>
            {!isPro ? (
              <Pressable style={st.proBar} onPress={() => router.push('/paywall')}>
                <Text style={st.proBarText}>Send unlimited invoices with Quillbill Pro</Text>
                <Text style={st.proBarCta}>Try free ›</Text>
              </Pressable>
            ) : null}
            <View style={st.tabs}>
              {(
                [
                  ['all', 'All'],
                  ['unpaid', 'Unpaid'],
                  ['paid', 'Paid'],
                  ['estimates', 'Estimates'],
                ] as const
              ).map(([k, l]) => (
                <Chip key={k} label={l} active={tab === k} onPress={() => setTab(k)} />
              ))}
            </View>
          </View>
        }
        ItemSeparatorComponent={() => <View style={{ height: 10 }} />}
        renderItem={({ item }) => <Row d={item} currency={cur} />}
        ListEmptyComponent={
          <View style={st.empty}>
            <Text style={st.emptyTitle}>{docs.length ? 'Nothing here yet' : 'Your first invoice is one tap away'}</Text>
            <Text style={st.emptySub}>{docs.length ? 'Try another tab.' : 'Add what you did and what it costs. Quillbill does the maths.'}</Text>
          </View>
        }
      />
      <View style={[st.fabWrap, { paddingBottom: insets.bottom + 14 }]}>
        <Btn label="+  New" onPress={() => setNewOpen(true)} style={st.fab} />
      </View>
      <Modal visible={newOpen} transparent animationType="fade" onRequestClose={() => setNewOpen(false)}>
        <Pressable style={st.scrim} onPress={() => setNewOpen(false)}>
          <View style={[st.sheet, { paddingBottom: insets.bottom + 18 }]}>
            <Text style={st.sheetTitle}>What are you making?</Text>
            <Pressable style={st.choice} onPress={() => create('invoice')}>
              <Text style={st.choiceTitle}>Invoice</Text>
              <Text style={st.choiceSub}>Ask to be paid for work you did</Text>
            </Pressable>
            <Pressable style={st.choice} onPress={() => create('estimate')}>
              <Text style={st.choiceTitle}>Estimate</Text>
              <Text style={st.choiceSub}>Send a price before you start, turn it into an invoice later</Text>
            </Pressable>
          </View>
        </Pressable>
      </Modal>
    </View>
  );
}

function Row({ d, currency }: { d: Doc; currency: string }) {
  const st2 = statusLabel(d);
  const total = totals(d).total;
  let when = '';
  if (d.status === 'paid' && d.paidAt) when = `Paid ${pretty(new Date(d.paidAt).toISOString().slice(0, 10))}`;
  else if (d.kind === 'invoice') when = d.dueDate < today() && d.status === 'sent' ? `Was due ${pretty(d.dueDate)}` : `Due ${pretty(d.dueDate)}`;
  else when = `Valid until ${pretty(d.dueDate)}`;
  return (
    <Pressable
      onPress={() => {
        tap();
        router.push({ pathname: '/doc/[id]', params: { id: d.id } });
      }}
      style={({ pressed }) => [st.row, pressed && { opacity: 0.85 }]}>
      <View style={[st.edge, { backgroundColor: st2.tone === 'paid' || st2.tone === 'ok' ? C.ledger : st2.tone === 'late' ? C.stamp : st2.tone === 'due' ? C.amber : C.line }]} />
      <View style={{ flex: 1 }}>
        <View style={st.rowTop}>
          <Text style={st.client} numberOfLines={1}>
            {d.client.name || 'No client yet'}
          </Text>
          <Text style={st.amount}>{fmt(total, currency)}</Text>
        </View>
        <View style={st.rowBottom}>
          <Text style={st.meta}>
            {d.number} · {when}
          </Text>
          <Pill label={st2.label} tone={st2.tone} />
        </View>
      </View>
    </Pressable>
  );
}

const st = StyleSheet.create({
  top: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 },
  brand: { fontFamily: F.serifItalic, fontSize: 26, color: C.ink },
  link: { fontFamily: F.sansMed, fontSize: 15, color: C.ink2 },
  hero: { backgroundColor: C.ink, borderRadius: 22, padding: 20, marginBottom: 12 },
  heroLabel: { fontFamily: F.sansMed, fontSize: 14, color: '#B9B1A5' },
  heroAmount: { fontFamily: F.serif, fontSize: 40, color: C.paper, letterSpacing: -1, marginTop: 2 },
  heroRow: { flexDirection: 'row', marginTop: 16, borderTopWidth: 1, borderTopColor: '#3A3833', paddingTop: 12 },
  heroSmallLabel: { fontFamily: F.sans, fontSize: 12, color: '#948D83' },
  heroSmall: { fontFamily: F.sansBold, fontSize: 16, color: C.paper, marginTop: 2 },
  proBar: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', backgroundColor: C.stampSoft, borderRadius: 14, paddingHorizontal: 14, paddingVertical: 12, marginBottom: 12 },
  proBarText: { fontFamily: F.sansMed, fontSize: 14, color: C.ink, flex: 1 },
  proBarCta: { fontFamily: F.sansBold, fontSize: 14, color: C.stamp },
  tabs: { flexDirection: 'row', gap: 8, marginBottom: 14, flexWrap: 'wrap' },
  row: { flexDirection: 'row', backgroundColor: C.card, borderRadius: 16, borderWidth: 1, borderColor: C.line, overflow: 'hidden' },
  edge: { width: 5 },
  rowTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline', paddingHorizontal: 14, paddingTop: 13, gap: 10 },
  rowBottom: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 14, paddingBottom: 12, paddingTop: 6 },
  client: { fontFamily: F.sansBold, fontSize: 16, color: C.ink, flex: 1 },
  amount: { fontFamily: F.serif, fontSize: 18, color: C.ink },
  meta: { fontFamily: F.sans, fontSize: 13, color: C.ink3 },
  empty: { paddingVertical: 40, alignItems: 'center' },
  emptyTitle: { fontFamily: F.serif, fontSize: 20, color: C.ink, textAlign: 'center' },
  emptySub: { fontFamily: F.sans, fontSize: 14, color: C.ink2, textAlign: 'center', marginTop: 6, maxWidth: 260 },
  fabWrap: { position: 'absolute', left: 0, right: 0, bottom: 0, alignItems: 'center' },
  fab: { width: 160, borderRadius: 999, shadowColor: '#000', shadowOpacity: 0.2, shadowRadius: 14, shadowOffset: { width: 0, height: 6 }, elevation: 6 },
  scrim: { flex: 1, backgroundColor: 'rgba(28,27,25,0.35)', justifyContent: 'flex-end' },
  sheet: { backgroundColor: C.paper, borderTopLeftRadius: 24, borderTopRightRadius: 24, padding: 20, gap: 10 },
  sheetTitle: { fontFamily: F.serif, fontSize: 22, color: C.ink, marginBottom: 4 },
  choice: { backgroundColor: C.card, borderRadius: 16, borderWidth: 1, borderColor: C.line, padding: 16 },
  choiceTitle: { fontFamily: F.sansBold, fontSize: 17, color: C.ink },
  choiceSub: { fontFamily: F.sans, fontSize: 14, color: C.ink2, marginTop: 2 },
});
