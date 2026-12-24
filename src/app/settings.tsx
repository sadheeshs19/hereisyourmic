import { Image } from 'expo-image';
import { router } from 'expo-router';
import { useState } from 'react';
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Btn, Chip, Field, Header, SectionTitle, s as ui } from '@/components/ui';
import { notify } from '@/lib/confirm';
import { pickLogo } from '@/lib/logo';
import { CURRENCIES, parseNum } from '@/lib/money';
import { usePro } from '@/lib/pro';
import { emptyBusiness, useStore } from '@/lib/store';
import { C, F } from '@/lib/theme';

export default function Settings() {
  const insets = useSafeAreaInsets();
  const { business, saveBusiness } = useStore();
  const { isPro, restore } = usePro();
  const [b, setB] = useState({ ...emptyBusiness, ...(business ?? {}) });
  const [tax, setTax] = useState(b.defaultTaxRate ? String(b.defaultTaxRate) : '');
  const set = (k: keyof typeof b) => (v: string) => setB((x) => ({ ...x, [k]: v }));

  return (
    <KeyboardAvoidingView style={{ flex: 1, backgroundColor: C.paper }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <Header title="Settings" />
      <ScrollView contentContainerStyle={{ padding: 20, paddingTop: 4, paddingBottom: insets.bottom + 40 }} keyboardShouldPersistTaps="handled">
        <Pressable style={[st.pro, isPro && { backgroundColor: C.mintSoft }]} onPress={() => (isPro ? null : router.push('/paywall'))}>
          <Text style={st.proTitle}>{isPro ? 'Quillbill Pro is on' : 'Quillbill Pro'}</Text>
          <Text style={st.proSub}>{isPro ? 'All six designs, payment reminders and no Quillbill line.' : 'Five more invoice designs, payment reminders and no Quillbill line.'}</Text>
        </Pressable>

        <SectionTitle>Your business</SectionTitle>
        <Pressable
          style={st.logoRow}
          onPress={async () => {
            const uri = await pickLogo();
            if (uri) setB((x) => ({ ...x, logo: uri }));
          }}>
          {b.logo ? <Image source={{ uri: b.logo }} style={st.logo} contentFit="contain" /> : <View style={[st.logo, { backgroundColor: C.line }]} />}
          <Text style={st.logoText}>{b.logo ? 'Change logo' : 'Add logo'}</Text>
          {b.logo ? (
            <Pressable hitSlop={10} onPress={() => setB((x) => ({ ...x, logo: null }))}>
              <Text style={[st.logoText, { color: C.late }]}>Remove</Text>
            </Pressable>
          ) : null}
        </Pressable>
        <Field label="Business name" value={b.name} onChangeText={set('name')} />
        <Field label="Email" value={b.email} onChangeText={set('email')} keyboardType="email-address" autoCapitalize="none" />
        <Field label="Phone" value={b.phone} onChangeText={set('phone')} keyboardType="phone-pad" />
        <Field label="Address" value={b.address} onChangeText={set('address')} multiline />
        <Field label="Website" value={b.website} onChangeText={set('website')} autoCapitalize="none" />
        <Field label="Tax or company number" value={b.taxId} onChangeText={set('taxId')} hint="Shown under your address if filled in" />

        <SectionTitle>Getting paid</SectionTitle>
        <Field label="How clients can pay you" value={b.paymentInfo} onChangeText={set('paymentInfo')} multiline placeholder={'Bank transfer to …\nor pay by card at …'} hint="Printed on every invoice" />
        <Text style={ui.label}>Currency</Text>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8 }} style={{ marginBottom: 16 }}>
          {CURRENCIES.map((c) => (
            <Chip key={c.code} label={c.code} active={b.currency === c.code} onPress={() => setB((x) => ({ ...x, currency: c.code }))} />
          ))}
        </ScrollView>
        <Text style={ui.label}>Invoices due in</Text>
        <View style={{ flexDirection: 'row', gap: 8, flexWrap: 'wrap', marginBottom: 16 }}>
          {[0, 7, 14, 30].map((n) => (
            <Chip key={n} label={n === 0 ? 'On receipt' : `${n} days`} active={b.defaultDueDays === n} onPress={() => setB((x) => ({ ...x, defaultDueDays: n }))} />
          ))}
        </View>
        <Field
          label="Default tax %"
          value={tax}
          onChangeText={(v) => {
            setTax(v);
            setB((x) => ({ ...x, defaultTaxRate: parseNum(v) }));
          }}
          keyboardType="decimal-pad"
          placeholder="0"
        />
        <Field label="Default note" value={b.defaultNotes} onChangeText={set('defaultNotes')} multiline />

        <Btn
          label="Save"
          disabled={!b.name.trim()}
          onPress={() => {
            saveBusiness(b);
            router.back();
          }}
          style={{ marginTop: 6 }}
        />
        <Btn
          label="Restore purchase"
          kind="ghost"
          onPress={async () => {
            const ok = await restore();
            notify(ok ? 'Pro restored' : 'Nothing to restore', ok ? 'Welcome back.' : 'We could not find a Pro subscription for this account.');
          }}
          style={{ marginTop: 6 }}
        />
        <Text style={st.foot}>Everything you make is saved on this phone only.</Text>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const st = StyleSheet.create({
  pro: { backgroundColor: C.card, borderWidth: 1, borderColor: C.line, borderRadius: 16, padding: 16 },
  proTitle: { fontFamily: F.display, fontSize: 20, color: C.ink },
  proSub: { fontFamily: F.sans, fontSize: 14, color: C.ink2, marginTop: 4 },
  logoRow: { flexDirection: 'row', alignItems: 'center', gap: 14, marginBottom: 16 },
  logo: { width: 56, height: 56, borderRadius: 12 },
  logoText: { fontFamily: F.sansMed, fontSize: 15, color: C.ink },
  foot: { fontFamily: F.sans, fontSize: 12, color: C.ink3, textAlign: 'center', marginTop: 18 },
});
