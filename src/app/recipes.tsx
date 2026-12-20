import { router } from 'expo-router';
import React from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Lock } from '../components/icons';
import { Card, Header, PrimaryButton, T } from '../components/ui';
import { RECIPES } from '../lib/content';
import { usePro } from '../lib/pro';
import { C, F } from '../lib/theme';

const FREE_RECIPES = 2;

export default function Recipes() {
  const insets = useSafeAreaInsets();
  const { isPro } = usePro();
  const shown = isPro ? RECIPES : RECIPES.slice(0, FREE_RECIPES);
  return (
    <View style={{ flex: 1, backgroundColor: C.bg }}>
      <Header title="Drinks to try" />
      <ScrollView contentContainerStyle={{ padding: 20, paddingBottom: insets.bottom + 40 }}>
        <Text style={T.h2}>Keep the ritual</Text>
        <Text style={[T.dim, { marginTop: 6, marginBottom: 16 }]}>A nice glass, ice, something with a bit of bite. All alcohol-free.</Text>
        {shown.map(r => (
          <Card key={r.name} style={{ marginBottom: 12 }}>
            <Text style={T.h3}>{r.name}</Text>
            <Text style={[st.vibe]}>{r.vibe}</Text>
            {r.ingredients.map(i => (
              <View key={i} style={st.ing}>
                <View style={st.dot} />
                <Text style={T.body}>{i}</Text>
              </View>
            ))}
            <Text style={[T.dim, { marginTop: 10 }]}>{r.method}</Text>
          </Card>
        ))}
        {!isPro ? (
          <Card style={{ marginTop: 4 }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
              <Lock size={13} color={C.plum} />
              <Text style={T.h3}>{RECIPES.length - FREE_RECIPES} more recipes</Text>
            </View>
            <Text style={[T.dim, { marginTop: 6 }]}>Spritzes, warm mugs for cosy nights and party drinks nobody will question.</Text>
            <PrimaryButton label="Unlock with Sundew Plus" style={{ marginTop: 14 }} onPress={() => router.push({ pathname: '/paywall', params: { from: 'recipes' } })} />
          </Card>
        ) : null}
      </ScrollView>
    </View>
  );
}

const st = StyleSheet.create({
  vibe: { fontFamily: F.serifItalic, fontSize: 15, color: C.plum, marginTop: 2, marginBottom: 10 },
  ing: { flexDirection: 'row', alignItems: 'center', gap: 10, marginTop: 4 },
  dot: { width: 6, height: 6, borderRadius: 3, backgroundColor: C.sun },
});
