import { Pressable, ScrollView, StyleSheet, Text, View, type ViewStyle } from 'react-native';

import { tap } from '@/components/ui';
import { DESIGNS, type Design } from '@/lib/designs';
import { C, F } from '@/lib/theme';
import type { Business, Doc, TemplateId } from '@/lib/types';

import { InvoiceArt } from './invoice-art';

// A strip of the person's own invoice in every design.
export function DesignPicker({
  doc,
  business,
  value,
  onPick,
  isPro,
  designs = DESIGNS,
  dark,
  size = 84,
  crop,
  style,
}: {
  doc: Doc;
  business: Business;
  value: TemplateId;
  onPick: (id: TemplateId) => void;
  isPro: boolean;
  designs?: Design[];
  dark?: boolean;
  size?: number;
  crop?: number; // show only the top part, this tall
  style?: ViewStyle;
}) {
  return (
    <ScrollView horizontal showsHorizontalScrollIndicator={false} style={style} contentContainerStyle={{ gap: 12, paddingHorizontal: 20 }}>
      {designs.map((d) => {
        const on = d.id === value;
        return (
          <Pressable
            key={d.id}
            accessibilityRole="button"
            accessibilityState={{ selected: on }}
            accessibilityLabel={`${d.name} design${d.pro && !isPro ? ', part of Pro' : ''}`}
            onPress={() => {
              tap();
              onPick(d.id);
            }}>
            <View style={[st.frame, { borderColor: on ? C.mint : 'transparent' }]}>
              <View style={[st.sheet, { borderColor: dark ? C.nightText : C.line, height: crop }]}>
                <InvoiceArt doc={{ ...doc, template: d.id }} business={business} width={size} />
              </View>
            </View>
            <Text style={[st.name, dark && { color: '#fff' }]}>{d.name}</Text>
            {isPro ? null : <Text style={[st.tag, dark && { color: C.nightText }]}>{d.pro ? 'Pro' : 'Free'}</Text>}
          </Pressable>
        );
      })}
    </ScrollView>
  );
}

const st = StyleSheet.create({
  frame: { borderWidth: 3, borderRadius: 10, padding: 2 },
  sheet: { borderWidth: 1, borderRadius: 6, overflow: 'hidden' },
  name: { fontFamily: F.sansBold, fontSize: 14, color: C.ink, textAlign: 'center', marginTop: 5 },
  tag: { fontFamily: F.sans, fontSize: 13, color: C.ink3, textAlign: 'center' },
});
