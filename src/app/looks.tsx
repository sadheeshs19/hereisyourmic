import { Image } from 'expo-image';
import { router } from 'expo-router';
import React from 'react';
import { FlatList, Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Back } from '../components/icons';
import { IconButton, tap } from '../components/ui';
import { useStore } from '../lib/store';
import { C, F } from '../lib/theme';

export default function Looks() {
  const insets = useSafeAreaInsets();
  const { looks } = useStore();
  return (
    <FlatList
      style={{ flex: 1, backgroundColor: C.bg }}
      data={looks}
      numColumns={2}
      keyExtractor={l => l.id}
      columnWrapperStyle={{ gap: 12 }}
      contentContainerStyle={{ paddingTop: insets.top + 8, paddingBottom: insets.bottom + 30, paddingHorizontal: 20, gap: 14 }}
      ListHeaderComponent={
        <View style={{ marginBottom: 6 }}>
          <IconButton label="Back" onPress={() => router.back()}>
            <Back />
          </IconButton>
          <Text style={st.h1}>Your looks</Text>
          <Text style={st.lede}>Every style you have tried, saved on this phone.</Text>
        </View>
      }
      ListEmptyComponent={<Text style={st.lede}>No looks yet. Pick a cut or a colour on the home screen.</Text>}
      renderItem={({ item }) => (
        <Pressable onPress={() => (tap(), router.push({ pathname: '/look/[id]', params: { id: item.id } }))} style={{ flex: 1, maxWidth: '48.5%' }}>
          <Image source={{ uri: item.after || item.before }} style={[st.img, item.status !== 'done' && { opacity: 0.5 }]} contentFit="cover" />
          <Text style={st.name} numberOfLines={1}>
            {item.status === 'making' ? 'Styling…' : item.status === 'failed' ? 'Did not work, tap to retry' : item.title}
          </Text>
        </Pressable>
      )}
    />
  );
}

const st = StyleSheet.create({
  h1: { color: C.text, fontFamily: F.serif, fontSize: 32, letterSpacing: -0.6, marginTop: 14 },
  lede: { color: C.dim, fontFamily: F.body, fontSize: 15, lineHeight: 22, marginTop: 6, marginBottom: 10 },
  img: { width: '100%', aspectRatio: 3 / 4, borderRadius: 18, backgroundColor: C.surface2 },
  name: { color: C.text, fontFamily: F.semi, fontSize: 14, marginTop: 6 },
});
