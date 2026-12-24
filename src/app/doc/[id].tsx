import { router, useFocusEffect, useLocalSearchParams } from 'expo-router';
import { useCallback, useState } from 'react';
import { Animated, Pressable, ScrollView, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { DesignPicker } from '@/components/design-picker';
import { DocPreview } from '@/components/doc-preview';
import { Btn, Header, Pill, tap } from '@/components/ui';
import { confirm, notify } from '@/lib/confirm';
import { designOf, FREE_DESIGN } from '@/lib/designs';
import { docHtml } from '@/lib/html';
import { fmt, totals } from '@/lib/money';
import { printDoc, sharePdf } from '@/lib/pdf';
import { usePro } from '@/lib/pro';
import { emptyBusiness, statusLabel, useStore } from '@/lib/store';
import { ACCENTS, C, F } from '@/lib/theme';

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
  const [stampAnim] = useState(() => new Animated.Value(0));
  const [showStamp, setShowStamp] = useState(false);

  const design = designOf(doc?.template ?? FREE_DESIGN);
  const locked = design.pro && !isPro;

  // Clean is free to send. Choosing "send in Clean" also switches the saved invoice, so what you see is what was sent.
  const send = async (inClean = false) => {
    if (!doc) return;
    if (locked && !inClean) {
      setPendingSend(true);
      router.push({ pathname: '/paywall', params: { from: 'send', design: doc.template, doc: doc.id } });
      return;
    }
    const out = inClean ? { ...doc, template: FREE_DESIGN } : doc;
    setBusy(true);
    try {
      await sharePdf(out, business, !isPro);
      if (out.status === 'draft') store.saveDoc({ ...out, status: 'sent', sentAt: Date.now() });
      else if (inClean) store.saveDoc(out);
    } catch {
      notify('Could not make the PDF', 'Please try again.');
    } finally {
      setBusy(false);
    }
  };

  // Back from the plans screen: carry on with the send if Pro was bought, otherwise forget it.
  // The short wait lets the plans screen finish closing before the share sheet opens.
  useFocusEffect(
    useCallback(() => {
      if (!pendingSend) return;
      const t = setTimeout(() => {
        setPendingSend(false);
        if (isPro) send();
      }, 600);
      return () => clearTimeout(t);
      // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [pendingSend, isPro]),
  );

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
  const html = docHtml(doc, business, { credit: !isPro });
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
      <ScrollView contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: insets.bottom + 210 }}>
        {first ? (
          <View style={st.tip}>
            <Text style={st.tipText}>This is the PDF your client gets. Send it by email, message or any app.</Text>
          </View>
        ) : null}
        <View style={[st.paper, { width: previewW, height: previewH }]}>
          <DocPreview html={html} height={previewH} />
        </View>

        <Text style={st.label}>Design</Text>
        <DesignPicker doc={doc} business={business} value={doc.template} isPro={isPro} onPick={(template) => store.saveDoc({ ...doc, template })} style={{ marginHorizontal: -20 }} />
        <Text style={st.about}>{design.about}</Text>
        <View style={[st.row, { marginTop: 12 }]}>
          {ACCENTS.map((a) => (
            <Pressable
              key={a}
              accessibilityRole="button"
              accessibilityLabel={`Color ${ACCENTS.indexOf(a) + 1}`}
              accessibilityState={{ selected: doc.accent === a }}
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
          {isInvoice && doc.status === 'sent' ? <Action label="Send a reminder" onPress={() => router.push({ pathname: '/remind/[id]', params: { id: doc.id } })} /> : null}
          {business.template !== doc.template && !locked ? (
            <Action
              label={`Use ${design.name} for new invoices`}
              onPress={() => {
                store.saveBusiness({ ...business, template: doc.template, accent: doc.accent });
                notify(`${design.name} is now your usual design`, 'New invoices and estimates will start with it.');
              }}
            />
          ) : null}
          <Action
            label="Print"
            onPress={() => {
              if (locked) {
                router.push({ pathname: '/paywall', params: { from: 'print', design: doc.template, doc: doc.id } });
                return;
              }
              printDoc(doc, business, !isPro).catch(() => {});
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
        <Btn
          label={busy ? 'Making PDF…' : locked ? `Send in ${design.name} with Pro` : doc.status === 'draft' ? `Send ${isInvoice ? 'invoice' : 'estimate'}` : 'Send again'}
          onPress={() => send()}
          disabled={busy}
        />
        {locked ? <Btn kind="line" label="Send free in Clean" onPress={() => send(true)} disabled={busy} style={{ marginTop: 8 }} /> : null}
        {first ? (
          <Pressable onPress={() => router.replace('/home')} style={{ alignSelf: 'center', paddingTop: 10 }}>
            <Text style={st.later}>Go to my invoices</Text>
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
              <Text style={st.stampText}>Paid</Text>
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
      <Text style={[st.actionText, danger && { color: C.late }]}>{label}</Text>
    </Pressable>
  );
}

const st = StyleSheet.create({
  tip: { backgroundColor: C.mintSoft, borderRadius: 14, padding: 12, marginBottom: 12 },
  tipText: { fontFamily: F.sansMed, fontSize: 14, color: C.mintDeep },
  paper: {
    alignSelf: 'center',
    backgroundColor: '#fff',
    borderRadius: 6,
    overflow: 'hidden',
    shadowColor: '#0B2447',
    shadowOpacity: 0.12,
    shadowRadius: 18,
    shadowOffset: { width: 0, height: 8 },
    elevation: 4,
  },
  label: { fontFamily: F.sansBold, fontSize: 15, color: C.ink2, marginTop: 24, marginBottom: 10 },
  row: { flexDirection: 'row', gap: 10, flexWrap: 'wrap' },
  about: { fontFamily: F.sans, fontSize: 14, color: C.ink2, marginTop: 10, marginBottom: 2 },
  swatch: { width: 40, height: 40, borderRadius: 20, borderWidth: 4, borderColor: C.paper },
  swatchOn: { borderColor: C.mint },
  actions: { backgroundColor: C.card, borderRadius: 16, borderWidth: 1, borderColor: C.line, overflow: 'hidden' },
  action: { paddingHorizontal: 16, paddingVertical: 15, borderBottomWidth: 1, borderBottomColor: C.line },
  actionText: { fontFamily: F.sansMed, fontSize: 16, color: C.ink },
  bottom: { position: 'absolute', left: 0, right: 0, bottom: 0, paddingHorizontal: 20, paddingTop: 10, backgroundColor: C.paper, borderTopWidth: 1, borderTopColor: C.line },
  later: { fontFamily: F.sansMed, fontSize: 14, color: C.ink2 },
  stampWrap: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  stamp: { borderWidth: 6, borderColor: C.mintDeep, borderRadius: 16, paddingHorizontal: 30, paddingVertical: 6, backgroundColor: 'rgba(217,246,235,0.94)' },
  stampText: { fontFamily: F.displayHeavy, fontSize: 68, color: C.mintDeep },
});
