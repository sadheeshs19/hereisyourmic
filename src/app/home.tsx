import { router, useFocusEffect } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useCallback, useMemo, useState } from 'react';
import { FlatList, Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { InvoiceArt } from '@/components/invoice-art';
import { Btn, Chip, tap } from '@/components/ui';
import { pretty } from '@/lib/dates';
import { fmt, totals } from '@/lib/money';
import { usePro } from '@/lib/pro';
import { daysLate } from '@/lib/reminder';
import { sampleDoc } from '@/lib/sample';
import { emptyBusiness, isOverdue, statusLabel, useStore } from '@/lib/store';
import { C, F } from '@/lib/theme';
import type { Doc } from '@/lib/types';

type Tab = 'all' | 'unpaid' | 'paid' | 'estimates';

export default function Home() {
  const insets = useSafeAreaInsets();
  const { docs, business } = useStore();
  const { isPro } = usePro();
  const [tab, setTab] = useState<Tab>('all');
  const [focused, setFocused] = useState(true);
  const [now, setNow] = useState(() => Date.now());
  const cur = business?.currency ?? 'USD';

  useFocusEffect(
    useCallback(() => {
      setFocused(true);
      setNow(Date.now());
      return () => setFocused(false);
    }, []),
  );

  const sum = useMemo(() => {
    const monthAgo = now - 30 * 86400000;
    let onTime = 0;
    let late = 0;
    let paid = 0;
    let worst: Doc | null = null;
    for (const d of docs) {
      if (d.kind !== 'invoice') continue;
      const t = totals(d).total;
      if (isOverdue(d)) {
        late += t;
        if (!worst || d.dueDate < worst.dueDate) worst = d;
      } else if (d.status === 'sent') onTime += t;
      else if (d.status === 'paid' && (d.paidAt ?? 0) >= monthAgo) paid += t;
    }
    return { onTime, late, paid, worst };
  }, [docs, now]);

  const list = useMemo(
    () =>
      docs.filter((d) => {
        if (tab === 'estimates') return d.kind === 'estimate';
        if (tab === 'unpaid') return d.kind === 'invoice' && d.status !== 'paid';
        if (tab === 'paid') return d.kind === 'invoice' && d.status === 'paid';
        return true;
      }),
    [docs, tab],
  );

  const create = (id: 'new-invoice' | 'new-estimate') => router.push({ pathname: '/edit/[id]', params: { id } });
  const parts = [
    { key: 'Paid, last 30 days', value: sum.paid, color: C.mint },
    { key: 'Not due yet', value: sum.onTime, color: C.amberOnNight },
    { key: 'Late', value: sum.late, color: C.lateOnNight },
  ];
  const any = sum.paid + sum.onTime + sum.late > 0;

  return (
    <View style={{ flex: 1, backgroundColor: C.paper }}>
      {focused ? <StatusBar style="light" /> : null}
      <FlatList
        data={list}
        keyExtractor={(d) => d.id}
        contentContainerStyle={{ paddingBottom: insets.bottom + 110 }}
        ListHeaderComponent={
          <View>
            <View style={[st.hero, { paddingTop: insets.top + 12 }]}>
              {/* keeps the pull-down area navy */}
              <View style={st.heroBleed} />
              <View style={st.top}>
                <Text style={st.brand}>Quillbill</Text>
                <View style={{ flexDirection: 'row', gap: 20 }}>
                  <Pressable accessibilityRole="button" hitSlop={12} onPress={() => router.push('/clients')}>
                    <Text style={st.link}>Clients</Text>
                  </Pressable>
                  <Pressable accessibilityRole="button" hitSlop={12} onPress={() => router.push('/settings')}>
                    <Text style={st.link}>Settings</Text>
                  </Pressable>
                </View>
              </View>
              <Text style={st.heroLabel}>You are owed</Text>
              <Text style={st.heroAmount} numberOfLines={1} adjustsFontSizeToFit>
                {fmt(sum.onTime + sum.late, cur)}
              </Text>
              {any ? (
                <>
                  <View style={st.meter} accessible={false}>
                    {parts.map((p) => (p.value > 0 ? <View key={p.key} style={{ flex: p.value, minWidth: 6, backgroundColor: p.color }} /> : null))}
                  </View>
                  <View style={st.legend}>
                    {parts.map((p) => (
                      <View key={p.key}>
                        <Text style={[st.legendValue, { color: p.value > 0 ? p.color : C.nightText }]}>{fmt(p.value, cur)}</Text>
                        <Text style={st.legendKey}>{p.key}</Text>
                      </View>
                    ))}
                  </View>
                </>
              ) : (
                <Text style={st.heroHint}>Send an invoice and you can follow the money here.</Text>
              )}
            </View>

            {sum.worst ? (
              <View style={st.chase}>
                <View style={{ flex: 1 }}>
                  <Text style={st.chaseTitle}>
                    {sum.worst.client.name} is {daysLate(sum.worst)} {daysLate(sum.worst) === 1 ? 'day' : 'days'} late
                  </Text>
                  <Text style={st.chaseSub}>
                    {fmt(totals(sum.worst).total, cur)} on {sum.worst.number}
                  </Text>
                </View>
                <Btn small kind="navy" label="Remind" onPress={() => router.push({ pathname: '/remind/[id]', params: { id: sum.worst!.id } })} />
              </View>
            ) : docs.length && !business?.paymentInfo ? (
              <Pressable accessibilityRole="button" style={st.chase} onPress={() => router.push('/settings')}>
                <View style={{ flex: 1 }}>
                  <Text style={st.chaseTitle}>Tell clients how to pay you</Text>
                  <Text style={st.chaseSub}>Add your bank or card details once. They go on every invoice.</Text>
                </View>
                <Text style={st.chaseGo}>Add</Text>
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
        renderItem={({ item }) => <Row d={item} currency={cur} />}
        ListEmptyComponent={
          <View style={st.empty}>
            <Text style={st.emptyTitle}>{docs.length ? 'Nothing here yet' : 'No invoices yet'}</Text>
            <Text style={st.emptySub}>{docs.length ? 'Try another tab.' : 'Add a client, the work and the price. Quillbill does the math.'}</Text>
          </View>
        }
        ListFooterComponent={
          !isPro ? (
            <Pressable accessibilityRole="button" style={st.pro} onPress={() => router.push('/paywall')}>
              <View style={{ flex: 1 }}>
                <Text style={st.proTitle}>Five more invoice designs</Text>
                <Text style={st.proSub}>See your own invoice in each one with Quillbill Pro.</Text>
              </View>
              <View style={st.fan}>
                {(['column', 'headline'] as const).map((id, i) => (
                  <View key={id} style={[st.fanSheet, { right: i * 34, transform: [{ rotate: i ? '-7deg' : '6deg' }] }]}>
                    <InvoiceArt doc={{ ...(docs.find((d) => d.kind === 'invoice') ?? sampleDoc()), template: id }} business={business ?? emptyBusiness} width={66} />
                  </View>
                ))}
              </View>
            </Pressable>
          ) : undefined
        }
      />
      <View style={[st.bottom, { paddingBottom: insets.bottom + 10 }]}>
        <Btn label="New invoice" onPress={() => create('new-invoice')} style={{ flex: 1.7 }} />
        <Btn kind="line" label="Estimate" onPress={() => create('new-estimate')} style={{ flex: 1 }} />
      </View>
    </View>
  );
}

function Row({ d, currency }: { d: Doc; currency: string }) {
  const status = statusLabel(d);
  const color = { paid: C.mintDeep, ok: C.mintDeep, late: C.late, due: C.amber, draft: C.ink3 }[status.tone];
  let when = `Valid until ${pretty(d.dueDate)}`;
  if (d.status === 'paid' && d.paidAt) when = `Paid ${pretty(new Date(d.paidAt).toISOString().slice(0, 10))}`;
  else if (status.tone === 'late') when = `${daysLate(d)} ${daysLate(d) === 1 ? 'day' : 'days'} late`;
  else if (d.status === 'draft') when = 'Draft, not sent';
  else if (d.status === 'accepted') when = 'Accepted';
  else if (d.kind === 'invoice') when = `Due ${pretty(d.dueDate)}`;
  return (
    <Pressable
      accessibilityRole="button"
      onPress={() => {
        tap();
        router.push({ pathname: '/doc/[id]', params: { id: d.id } });
      }}
      style={({ pressed }) => [st.row, pressed && { backgroundColor: '#EAF1F5' }]}>
      <View style={{ flex: 1, gap: 2 }}>
        <Text style={st.client} numberOfLines={1}>
          {d.client.name || 'No client yet'}
        </Text>
        <Text style={st.meta}>{d.number}</Text>
      </View>
      <View style={{ alignItems: 'flex-end', gap: 2 }}>
        <Text style={st.amount}>{fmt(totals(d).total, currency)}</Text>
        <Text style={[st.when, { color }]}>{when}</Text>
      </View>
    </Pressable>
  );
}

const st = StyleSheet.create({
  hero: { backgroundColor: C.night, paddingHorizontal: 20, paddingBottom: 22, borderBottomLeftRadius: 26, borderBottomRightRadius: 26 },
  heroBleed: { position: 'absolute', left: 0, right: 0, top: -600, height: 600, backgroundColor: C.night },
  top: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 26 },
  brand: { fontFamily: F.displayHeavy, fontSize: 21, color: '#fff', letterSpacing: -0.4 },
  link: { fontFamily: F.sansMed, fontSize: 16, color: '#fff' },
  heroLabel: { fontFamily: F.sansMed, fontSize: 16, color: C.nightText },
  heroAmount: { fontFamily: F.displayHeavy, fontSize: 50, lineHeight: 58, color: '#fff', letterSpacing: -1.8 },
  heroHint: { fontFamily: F.sans, fontSize: 15, color: C.nightText, marginTop: 4 },
  meter: { flexDirection: 'row', gap: 3, height: 10, borderRadius: 5, overflow: 'hidden', marginTop: 16 },
  legend: { flexDirection: 'row', justifyContent: 'space-between', flexWrap: 'wrap', gap: 10, marginTop: 12 },
  legendValue: { fontFamily: F.sansBold, fontSize: 16 },
  legendKey: { fontFamily: F.sans, fontSize: 13, color: C.nightText, marginTop: 1 },
  chase: { flexDirection: 'row', alignItems: 'center', gap: 14, paddingHorizontal: 20, paddingVertical: 16, borderBottomWidth: 1, borderBottomColor: C.line },
  chaseTitle: { fontFamily: F.sansBold, fontSize: 16, color: C.ink },
  chaseSub: { fontFamily: F.sans, fontSize: 14, lineHeight: 19, color: C.ink2, marginTop: 2 },
  chaseGo: { fontFamily: F.sansBold, fontSize: 16, color: C.mintDeep },
  tabs: { flexDirection: 'row', gap: 8, paddingHorizontal: 20, paddingTop: 16, paddingBottom: 10, flexWrap: 'wrap' },
  row: { flexDirection: 'row', gap: 12, paddingHorizontal: 20, paddingVertical: 14, borderBottomWidth: 1, borderBottomColor: C.line },
  client: { fontFamily: F.sansBold, fontSize: 17, color: C.ink },
  amount: { fontFamily: F.display, fontSize: 18, color: C.ink, letterSpacing: -0.3 },
  meta: { fontFamily: F.sans, fontSize: 14, color: C.ink3 },
  when: { fontFamily: F.sansMed, fontSize: 14 },
  empty: { paddingVertical: 36, paddingHorizontal: 20 },
  emptyTitle: { fontFamily: F.display, fontSize: 21, color: C.ink },
  emptySub: { fontFamily: F.sans, fontSize: 16, lineHeight: 22, color: C.ink2, marginTop: 4 },
  pro: { flexDirection: 'row', alignItems: 'center', gap: 12, marginHorizontal: 20, marginTop: 24, paddingLeft: 16, height: 104, borderRadius: 14, backgroundColor: C.mintSoft, overflow: 'hidden' },
  proTitle: { fontFamily: F.sansBold, fontSize: 16, color: C.ink },
  proSub: { fontFamily: F.sans, fontSize: 14, lineHeight: 19, color: C.ink2, marginTop: 2 },
  fan: { width: 122, height: 104 },
  fanSheet: { position: 'absolute', top: 22, marginRight: 14, borderRadius: 5, borderWidth: 1, borderColor: C.line, overflow: 'hidden' },
  bottom: { position: 'absolute', left: 0, right: 0, bottom: 0, flexDirection: 'row', gap: 10, paddingHorizontal: 20, paddingTop: 10, backgroundColor: C.paper, borderTopWidth: 1, borderTopColor: C.line },
});
