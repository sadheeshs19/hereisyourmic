import { router } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useEffect, useMemo, useState } from 'react';
import { Animated, KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { DesignPicker } from '@/components/design-picker';
import { InvoiceArt } from '@/components/invoice-art';
import { Btn, Chip, Field, s as ui } from '@/components/ui';
import { designOf } from '@/lib/designs';
import { CURRENCIES, fmt, parseNum, totals } from '@/lib/money';
import { useReduceMotion } from '@/lib/motion';
import { usePro } from '@/lib/pro';
import { sampleBusiness, sampleDoc } from '@/lib/sample';
import { emptyBusiness, useStore } from '@/lib/store';
import { C, F } from '@/lib/theme';
import type { Doc } from '@/lib/types';
import { pretty } from '@/lib/dates';

// Welcome, three short questions, then the finished invoice. Nothing is asked that the invoice does not need.
export default function Onboarding() {
  const insets = useSafeAreaInsets();
  const store = useStore();
  const { isPro } = usePro();
  const { width, height } = useWindowDimensions();
  const [step, setStep] = useState(0);
  const [name, setName] = useState(store.business?.name ?? '');
  const [client, setClient] = useState('');
  const [work, setWork] = useState('');
  const [price, setPrice] = useState('');
  const [currency, setCurrency] = useState(store.business?.currency ?? 'USD');
  const [draft] = useState<Doc>(() => ({ ...store.newDoc('invoice'), template: 'classic', accent: C.night }));
  const [savedId, setSavedId] = useState<string | null>(null);

  const business = useMemo(() => ({ ...emptyBusiness, ...(store.business ?? {}), name: name.trim(), currency }), [store.business, name, currency]);
  const live: Doc = {
    ...draft,
    client: { ...draft.client, name: client },
    items: [{ ...draft.items[0], name: work, rate: parseNum(price) }],
  };
  const saved = savedId ? store.getDoc(savedId) : undefined;

  const finish = () => {
    store.saveBusiness(business);
    const c = store.saveClient({ name: client, email: '', phone: '', address: '' });
    setSavedId(store.saveDoc({ ...live, client: { ...live.client, name: client.trim() }, clientId: c.id }).id);
    setStep(4);
  };

  const skip = () => {
    store.saveBusiness({ ...business });
    router.replace('/home');
  };

  if (step === 0) return <Welcome onStart={() => setStep(1)} onSkip={skip} />;

  if (step === 4) {
    const doc = saved ?? live;
    const artW = Math.min(width - 96, 300, (height - insets.top - insets.bottom - 470) / 1.294);
    return (
      <View style={{ flex: 1, backgroundColor: C.night, paddingTop: insets.top + 18, paddingBottom: insets.bottom + 12 }}>
        <StatusBar style="light" />
        <Text style={st.revealTitle}>Your first invoice is ready</Text>
        <Text style={st.revealSub}>
          {fmt(totals(doc).total, currency)} from {doc.client.name}, due {pretty(doc.dueDate)}
        </Text>
        <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
          <Reveal>
            <InvoiceArt doc={doc} business={business} width={Math.max(artW, 130)} />
          </Reveal>
        </View>
        <DesignPicker dark doc={doc} business={business} value={doc.template} isPro={isPro} onPick={(template) => store.saveDoc({ ...doc, template })} style={{ flexGrow: 0 }} />
        <Text style={st.about}>{designOf(doc.template).about}</Text>
        <View style={{ paddingHorizontal: 20 }}>
          <Btn label="Check and send it" onPress={() => router.replace({ pathname: '/doc/[id]', params: { id: doc.id, first: '1' } })} />
          <Pressable accessibilityRole="button" onPress={() => router.replace('/home')} style={st.quiet}>
            <Text style={[st.quietText, { color: '#fff' }]}>Go to my invoices</Text>
          </Pressable>
        </View>
      </View>
    );
  }

  const q = [
    { title: 'What name goes on your invoices?', sub: 'Your business name, or your own.' },
    { title: 'Who are you billing?', sub: 'The person or company that owes you money.' },
    { title: 'What was the work?', sub: 'One line is enough. You can add more later.' },
  ][step - 1];
  const ok = step === 1 ? name.trim() : step === 2 ? client.trim() : work.trim() && parseNum(price) > 0;
  const next = () => (step === 3 ? finish() : setStep(step + 1));
  const previewW = Math.min(width - 40, 340);

  return (
    <KeyboardAvoidingView style={{ flex: 1, backgroundColor: C.paper }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <View style={[st.bar, { paddingTop: insets.top + 10 }]}>
        <Pressable accessibilityRole="button" hitSlop={12} onPress={() => setStep(step - 1)}>
          <Text style={ui.backText}>Back</Text>
        </Pressable>
        <Text style={st.count}>{step} of 3</Text>
      </View>
      <ScrollView contentContainerStyle={{ padding: 20, paddingTop: 8 }} keyboardShouldPersistTaps="handled">
        <View style={[st.window, { width: previewW, height: Math.min(236, height * 0.27) }]}>
          <View style={step === 3 ? st.windowLow : null}>
            <InvoiceArt doc={live} business={business} width={previewW} />
          </View>
        </View>
        <Text style={st.q}>{q.title}</Text>
        <Text style={[ui.hSub, { marginBottom: 16 }]}>{q.sub}</Text>
        {step === 1 ? <Field key="n" label="Name" value={name} onChangeText={setName} placeholder="Maple & Co. Studio" autoFocus returnKeyType="next" onSubmitEditing={() => ok && next()} /> : null}
        {step === 2 ? <Field key="c" label="Client" value={client} onChangeText={setClient} placeholder="Harbor Street Bakery" autoFocus returnKeyType="next" onSubmitEditing={() => ok && next()} /> : null}
        {step === 3 ? (
          <>
            <Field key="w" label="Work" value={work} onChangeText={setWork} placeholder="Brand photography" autoFocus />
            <Field key="p" label={`Price in ${currency}`} value={price} onChangeText={setPrice} placeholder="640" keyboardType="decimal-pad" />
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8 }} keyboardShouldPersistTaps="handled">
              {CURRENCIES.map((c) => (
                <Chip key={c.code} label={c.code} active={currency === c.code} onPress={() => setCurrency(c.code)} />
              ))}
            </ScrollView>
          </>
        ) : null}
      </ScrollView>
      <View style={{ paddingHorizontal: 20, paddingTop: 8, paddingBottom: insets.bottom + 12 }}>
        <Btn label={step === 3 ? 'Show my invoice' : 'Continue'} onPress={next} disabled={!ok} />
      </View>
    </KeyboardAvoidingView>
  );
}

// The demo: an invoice fills itself in, then gets paid. It plays once and stops.
function Welcome({ onStart, onSkip }: { onStart: () => void; onSkip: () => void }) {
  const insets = useSafeAreaInsets();
  const { width, height } = useWindowDimensions();
  const reduce = useReduceMotion();
  const [beat, setBeat] = useState(0);
  const full = useMemo(() => sampleDoc(), []);
  const b = reduce ? 6 : beat;

  useEffect(() => {
    if (reduce || beat >= 6) return;
    const t = setTimeout(() => setBeat(beat + 1), beat === 5 ? 1300 : 650);
    return () => clearTimeout(t);
  }, [beat, reduce]);

  const doc: Doc = { ...full, client: { ...full.client, name: b >= 2 ? full.client.name : '' }, items: full.items.slice(0, Math.max(0, Math.min(3, b - 2))) };
  const artW = Math.min(width - 88, 300, (height - insets.top - insets.bottom - 330) / 1.294);
  return (
    <View style={{ flex: 1, backgroundColor: C.night, paddingTop: insets.top + 16, paddingBottom: insets.bottom + 12, paddingHorizontal: 24 }}>
      <StatusBar style="light" />
      <Text style={st.brand}>Quillbill</Text>
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
        <InvoiceArt doc={doc} business={b >= 1 ? sampleBusiness : { ...sampleBusiness, name: ' ', address: '', email: '' }} width={Math.max(artW, 150)} paid={b >= 6} />
      </View>
      <Text style={st.big}>Get paid faster</Text>
      <Text style={st.lead}>Answer three questions and your first invoice is done. It takes about 30 seconds.</Text>
      <Btn label="Make my first invoice" onPress={onStart} style={{ marginTop: 20 }} />
      <Pressable accessibilityRole="button" onPress={onSkip} style={st.quiet}>
        <Text style={[st.quietText, { color: C.nightText }]}>Skip for now</Text>
      </Pressable>
    </View>
  );
}

function Reveal({ children }: { children: React.ReactNode }) {
  const reduce = useReduceMotion();
  const [v] = useState(() => new Animated.Value(0));
  useEffect(() => {
    if (reduce) {
      v.setValue(1);
      return;
    }
    const a = Animated.spring(v, { toValue: 1, useNativeDriver: true, speed: 5, bounciness: 7 });
    a.start();
    return () => a.stop();
  }, [reduce, v]);
  return (
    <Animated.View
      style={{
        transform: [
          { translateY: v.interpolate({ inputRange: [0, 1], outputRange: [420, 0] }) },
          { rotate: v.interpolate({ inputRange: [0, 1], outputRange: ['9deg', '0deg'] }) },
        ],
      }}>
      {children}
    </Animated.View>
  );
}

const st = StyleSheet.create({
  brand: { fontFamily: F.displayHeavy, fontSize: 21, color: '#fff', letterSpacing: -0.4 },
  big: { fontFamily: F.displayHeavy, fontSize: 42, lineHeight: 46, color: '#fff', letterSpacing: -1.4 },
  lead: { fontFamily: F.sans, fontSize: 17, lineHeight: 24, color: C.nightText, marginTop: 8 },
  quiet: { alignSelf: 'center', minHeight: 44, justifyContent: 'center', paddingHorizontal: 16, marginTop: 4 },
  quietText: { fontFamily: F.sansMed, fontSize: 16 },
  bar: { flexDirection: 'row', justifyContent: 'space-between', paddingHorizontal: 20, paddingBottom: 8 },
  count: { fontFamily: F.sansMed, fontSize: 16, color: C.ink3 },
  window: { alignSelf: 'center', overflow: 'hidden', borderRadius: 10, borderWidth: 1, borderColor: C.line, backgroundColor: '#fff' },
  windowLow: { marginTop: -96 },
  q: { fontFamily: F.display, fontSize: 27, lineHeight: 32, color: C.ink, letterSpacing: -0.6, marginTop: 20 },
  revealTitle: { fontFamily: F.displayHeavy, fontSize: 32, lineHeight: 36, letterSpacing: -0.9, color: '#fff', paddingHorizontal: 20 },
  revealSub: { fontFamily: F.sans, fontSize: 16, lineHeight: 22, color: C.nightText, paddingHorizontal: 20, marginTop: 6 },
  about: { fontFamily: F.sans, fontSize: 14, color: C.nightText, paddingHorizontal: 20, marginTop: 10, marginBottom: 12 },
});
