import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import { Animated, Pressable, ScrollView, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { DocPreview } from '@/components/doc-preview';
import { Btn, Header, Pill, tap } from '@/components/ui';
import { confirm, notify } from '@/lib/confirm';
import { docHtml } from '@/lib/html';
import { fmt, totals } from '@/lib/money';
import { printDoc, sharePdf } from '@/lib/pdf';
import { usePro } from '@/lib/pro';
import { emptyBusiness, statusLabel, useStore } from '@/lib/store';
import { ACCENTS, C, F } from '@/lib/theme';
import type { TemplateId } from '@/lib/types';

const TEMPLATES: { id: TemplateId; label: string }[] = [
  { id: 'classic', label: 'Classic' },
  { id: 'band', label: 'Band' },
  { id: 'ink', label: 'Ink' },
];

export default function DocScreen() {
  const { id, first } = useLocalSearchParams<{ id: string; first?: string }>();
  const store = useStore();
  const { isPro } = usePro();
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const doc = store.getDoc(id);
  const business = store.business ?? emptyBusiness;
  const [pendingSend, setPendingSend] = useState(false);
  const [busy, setBusy] = useState(false);
  const stampAnim = useRef(new Animated.Value(0)).current;
  const [showStamp, setShowStamp] = useState(false);

  const send = async () => {
    if (!doc) return;
    if (!isPro) {
      setPendingSend(true);
      router.push({ pathname: '/paywall', params: { from: 'send' } });
      return;
    }
    setBusy(true);
    try {
      await sharePdf(doc, business);
      if (doc.status === 'draft') store.saveDoc({ ...doc, status: 'sent', sentAt: Date.now() });
    } catch {
      notify('Could not make the PDF', 'Please try again.');
    } finally {
      setBusy(false);
    }
  };

  useEffect(() => {
    if (pendingSend && isPro) {
      setPendingSend(false);
      send();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pendingSend, isPro]);

  if (!doc) {
    return (
      <View style={{ flex: 1, backgroundColor: C.paper }}>
        <Header title="Not found" />
      </View>
    );
  }

  const cur = business.currency;
  const t = totals(doc);
  const status = statusLabel(doc);
  const previewW = Math.min(width - 40, 560);
  const previewH = Math.round((previewW * 792) / 612);
  const html = docHtml(doc, business);
  const isInvoice = doc.kind === 'invoice';

  const markPaid = () => {
    store.saveDoc({ ...doc, status: 'paid', paidAt: Date.now(), sentAt: doc.sentAt ?? Date.now() });
    setShowStamp(true);
    stampAnim.setValue(0);
    Animated.sequence([
      Animated.spring(stampAnim, { toValue: 1, useNativeDriver: true, speed: 14, bounciness: 10 }),
      Animated.delay(900),
      Animated.timing(stampAnim, { toValue: 2, duration: 260, useNativeDriver: true }),
    ]).start(() => setShowStamp(false));
  };

  return (
    <View style={{ flex: 1, backgroundColor: C.paper }}>
      <Header
        title={doc.client.name || doc.number}
        sub={`${doc.number} · ${fmt(t.total, cur)}`}
        right={<Pill label={status.label} tone={status.tone} />}
      />
      <ScrollView contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: insets.bottom + 150 }}>
        {first ? (
          <View style={st.tip}>
            <Text style={st.tipText}>Looks good? Send it to your client as a PDF, by email, message or any app.</Text>
          </View>
        ) : null}
        <View style={[st.paper, { width: previewW, height: previewH }]}>
          <DocPreview html={html} height={previewH} />
        </View>

        <Text style={st.label}>Design</Text>
        <View style={st.row}>
          {TEMPLATES.map((tp) => (
            <Pressable
              key={tp.id}
              onPress={() => {
                tap();
                store.saveDoc({ ...doc, template: tp.id });
              }}
              style={[st.tpl, doc.template === tp.id && { borderColor: C.ink, backgroundColor: C.card }]}>
              <View style={[st.tplSwatch, tp.id === 'ink' ? { backgroundColor: C.ink } : tp.id === 'band' ? { backgroundColor: doc.accent } : { backgroundColor: '#fff', borderBottomWidth: 3, borderBottomColor: doc.accent }]} />
              <Text style={st.tplText}>{tp.label}</Text>
            </Pressable>
          ))}
        </View>
        <View style={[st.row, { marginTop: 12 }]}>
          {ACCENTS.map((a) => (
            <Pressable
              key={a}
              accessibilityLabel="Colour"
              onPress={() => {
                tap();
                store.saveDoc({ ...doc, accent: a });
              }}
              style={[st.swatch, { backgroundColor: a }, doc.accent === a && st.swatchOn]}
            />
          ))}
        </View>

        <Text style={st.label}>More</Text>
        <View style={st.actions}>
          <Action label="Edit" onPress={() => router.push({ pathname: '/edit/[id]', params: { id: doc.id } })} />
          {isInvoice && doc.status !== 'paid' ? <Action label="Mark as paid" onPress={markPaid} /> : null}
          {isInvoice && doc.status === 'paid' ? <Action label="Mark as unpaid" onPress={() => store.saveDoc({ ...doc, status: 'sent', paidAt: null })} /> : null}
          {!isInvoice ? (
            <Action
              label="Turn into invoice"
              onPress={() => {
                const inv = store.convertToInvoice(doc.id);
                if (inv) router.replace({ pathname: '/doc/[id]', params: { id: inv.id } });
              }}
            />
          ) : null}
          <Action
            label="Print"
            onPress={() => {
              if (!isPro) {
                router.push({ pathname: '/paywall', params: { from: 'print' } });
                return;
              }
              printDoc(doc, business).catch(() => {});
            }}
          />
          <Action
            label="Duplicate"
            onPress={() => {
              const c = store.duplicate(doc.id);
              if (c) router.replace({ pathname: '/edit/[id]', params: { id: c.id } });
            }}
          />
          <Action
            label="Delete"
            danger
            onPress={() =>
              confirm(`Delete ${doc.number}?`, 'This cannot be undone.', 'Delete', () => {
                store.deleteDoc(doc.id);
                router.replace('/home');
              })
            }
          />
        </View>
      </ScrollView>
      <View style={[st.bottom, { paddingBottom: insets.bottom + 12 }]}>
        <Btn label={busy ? 'Making PDF…' : doc.status === 'draft' ? `Send ${isInvoice ? 'invoice' : 'estimate'}` : 'Send again'} kind="stamp" onPress={send} disabled={busy} />
        {first ? (
          <Pressable onPress={() => router.replace('/home')} style={{ alignSelf: 'center', paddingTop: 10 }}>
            <Text style={st.later}>Not now, go to my invoices</Text>
          </Pressable>
        ) : null}
      </View>
      {showStamp ? (
        <View pointerEvents="none" style={StyleSheet.absoluteFill}>
          <View style={st.stampWrap}>
            <Animated.View
              style={[
                st.stamp,
                {
                  opacity: stampAnim.interpolate({ inputRange: [0, 0.3, 1, 2], outputRange: [0, 1, 1, 0] }),
                  transform: [{ rotate: '-14deg' }, { scale: stampAnim.interpolate({ inputRange: [0, 1, 2], outputRange: [2.4, 1, 1] }) }],
                },
              ]}>
              <Text style={st.stampText}>PAID</Text>
            </Animated.View>
          </View>
        </View>
      ) : null}
    </View>
  );
}

function Action({ label, onPress, danger }: { label: string; onPress: () => void; danger?: boolean }) {
  return (
    <Pressable
      onPress={() => {
        tap();
        onPress();
      }}
      style={({ pressed }) => [st.action, pressed && { opacity: 0.7 }]}>
      <Text style={[st.actionText, danger && { color: C.stamp }]}>{label}</Text>
    </Pressable>
  );
}

const st = StyleSheet.create({
  tip: { backgroundColor: C.ledgerSoft, borderRadius: 14, padding: 12, marginBottom: 12 },
  tipText: { fontFamily: F.sansMed, fontSize: 14, color: C.ledger },
  paper: {
    alignSelf: 'center',
    backgroundColor: '#fff',
    borderRadius: 6,
    overflow: 'hidden',
    shadowColor: '#3A2E1F',
    shadowOpacity: 0.12,
    shadowRadius: 18,
    shadowOffset: { width: 0, height: 8 },
    elevation: 4,
  },
  label: { fontFamily: F.sansBold, fontSize: 12, color: C.ink2, letterSpacing: 0.6, textTransform: 'uppercase', marginTop: 24, marginBottom: 10 },
  row: { flexDirection: 'row', gap: 10, flexWrap: 'wrap' },
  tpl: { flex: 1, borderWidth: 1.5, borderColor: C.line, borderRadius: 14, padding: 10, alignItems: 'center', gap: 8 },
  tplSwatch: { width: '100%', height: 26, borderRadius: 6 },
  tplText: { fontFamily: F.sansMed, fontSize: 14, color: C.ink },
  swatch: { width: 34, height: 34, borderRadius: 17, borderWidth: 3, borderColor: C.paper },
  swatchOn: { borderColor: C.ink },
  actions: { backgroundColor: C.card, borderRadius: 16, borderWidth: 1, borderColor: C.line, overflow: 'hidden' },
  action: { paddingHorizontal: 16, paddingVertical: 15, borderBottomWidth: 1, borderBottomColor: '#EFE8DC' },
  actionText: { fontFamily: F.sansMed, fontSize: 16, color: C.ink },
  bottom: { position: 'absolute', left: 0, right: 0, bottom: 0, paddingHorizontal: 20, paddingTop: 10, backgroundColor: C.paper, borderTopWidth: 1, borderTopColor: C.line },
  later: { fontFamily: F.sansMed, fontSize: 14, color: C.ink2 },
  stampWrap: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  stamp: { borderWidth: 6, borderColor: C.stamp, borderRadius: 16, paddingHorizontal: 30, paddingVertical: 6, backgroundColor: 'rgba(255,253,248,0.85)' },
  stampText: { fontFamily: F.serifBold, fontSize: 72, color: C.stamp, letterSpacing: 8 },
});
