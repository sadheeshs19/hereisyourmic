import { Image } from 'expo-image';
import { router } from 'expo-router';
import { useState } from 'react';
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Slip } from '@/components/slip';
import { Btn, Chip, Field, s as ui } from '@/components/ui';
import { pickLogo } from '@/lib/logo';
import { CURRENCIES } from '@/lib/money';
import { emptyBusiness, useStore } from '@/lib/store';
import { C, F } from '@/lib/theme';

export default function Onboarding() {
  const insets = useSafeAreaInsets();
  const { saveBusiness, business } = useStore();
  const [step, setStep] = useState(0);
  const [b, setB] = useState({ ...emptyBusiness, ...(business ?? {}) });
  const set = (k: keyof typeof b) => (v: string) => setB((x) => ({ ...x, [k]: v }));

  const finish = () => {
    saveBusiness({ ...b, name: b.name.trim() });
    router.replace({ pathname: '/edit/[id]', params: { id: 'new-invoice', first: '1' } });
  };

  if (step === 0) {
    return (
      <View style={[st.screen, { paddingTop: insets.top + 24, paddingBottom: insets.bottom + 20 }]}>
        <Text style={st.brand}>Quillbill</Text>
        <View style={{ flex: 1, justifyContent: 'center' }}>
          <Slip />
        </View>
        <Text style={st.big}>Invoices that{'\n'}
          <Text style={st.bigItalic}>get you paid.</Text>
        </Text>
        <Text style={st.lead}>Make a clean, professional invoice or estimate in under a minute and send it as a PDF.</Text>
        <Btn label="Make my first invoice" onPress={() => setStep(1)} style={{ marginTop: 22 }} />
      </View>
    );
  }

  return (
    <KeyboardAvoidingView style={{ flex: 1, backgroundColor: C.paper }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView contentContainerStyle={{ padding: 20, paddingTop: insets.top + 16, paddingBottom: insets.bottom + 30 }} keyboardShouldPersistTaps="handled">
        <View style={st.dots}>
          {[1, 2].map((i) => (
            <View key={i} style={[st.dot, step >= i && { backgroundColor: C.ink, width: 26 }]} />
          ))}
        </View>
        {step === 1 ? (
          <>
            <Text style={ui.hTitle}>Who is sending{'\n'}the invoice?</Text>
            <Text style={[ui.hSub, { marginBottom: 22 }]}>This goes at the top of every invoice. You can change it later.</Text>
            <Field label="Business or your name" value={b.name} onChangeText={set('name')} placeholder="Maple & Co. Studio" autoFocus />
            <Field label="Email" value={b.email} onChangeText={set('email')} placeholder="hello@maplestudio.com" keyboardType="email-address" autoCapitalize="none" />
            <Field label="Phone" value={b.phone} onChangeText={set('phone')} placeholder="Optional" keyboardType="phone-pad" />
            <Btn label="Continue" onPress={() => setStep(2)} disabled={!b.name.trim()} style={{ marginTop: 8 }} />
          </>
        ) : (
          <>
            <Text style={ui.hTitle}>Make it look{'\n'}like yours</Text>
            <Text style={[ui.hSub, { marginBottom: 22 }]}>A logo and address make invoices look trustworthy, and clients pay them faster.</Text>
            <Pressable style={st.logoBox} onPress={async () => {
              const uri = await pickLogo();
              if (uri) setB((x) => ({ ...x, logo: uri }));
            }}>
              {b.logo ? <Image source={{ uri: b.logo }} style={{ width: 84, height: 84 }} contentFit="contain" /> : <Text style={st.logoPlus}>+</Text>}
              <View style={{ flex: 1 }}>
                <Text style={st.logoTitle}>{b.logo ? 'Change logo' : 'Add your logo'}</Text>
                <Text style={st.logoSub}>Optional, from your photos</Text>
              </View>
            </Pressable>
            <Field label="Business address" value={b.address} onChangeText={set('address')} placeholder={'12 Orchard Lane\nSpringfield'} multiline />
            <Text style={ui.label}>Currency</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8, paddingBottom: 4 }} style={{ marginBottom: 22 }}>
              {CURRENCIES.map((c) => (
                <Chip key={c.code} label={c.code} active={b.currency === c.code} onPress={() => setB((x) => ({ ...x, currency: c.code }))} />
              ))}
            </ScrollView>
            <Btn label="Create my first invoice" onPress={finish} />
            <Pressable onPress={() => setStep(1)} style={{ alignSelf: 'center', padding: 14 }}>
              <Text style={ui.backText}>Back</Text>
            </Pressable>
          </>
        )}
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const st = StyleSheet.create({
  screen: { flex: 1, backgroundColor: C.paper, paddingHorizontal: 24 },
  brand: { fontFamily: F.serifItalic, fontSize: 24, color: C.ink, textAlign: 'center' },
  big: { fontFamily: F.serif, fontSize: 40, lineHeight: 44, color: C.ink, letterSpacing: -1 },
  bigItalic: { fontFamily: F.serifItalic, color: C.stamp },
  lead: { fontFamily: F.sans, fontSize: 16, lineHeight: 23, color: C.ink2, marginTop: 12 },
  dots: { flexDirection: 'row', gap: 6, marginBottom: 18 },
  dot: { width: 10, height: 6, borderRadius: 3, backgroundColor: C.line },
  logoBox: { flexDirection: 'row', alignItems: 'center', gap: 16, backgroundColor: C.card, borderWidth: 1.5, borderStyle: 'dashed', borderColor: C.line, borderRadius: 18, padding: 14, marginBottom: 18 },
  logoPlus: { width: 84, height: 84, borderRadius: 14, backgroundColor: '#EFE8DC', textAlign: 'center', lineHeight: 84, fontSize: 34, color: C.ink2, fontFamily: F.sans, overflow: 'hidden' },
  logoTitle: { fontFamily: F.sansBold, fontSize: 16, color: C.ink },
  logoSub: { fontFamily: F.sans, fontSize: 13, color: C.ink3, marginTop: 2 },
});
