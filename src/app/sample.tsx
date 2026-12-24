import { router } from 'expo-router';
import React, { useState } from 'react';
import { ScrollView, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Compare } from '../components/compare';
import { Back } from '../components/icons';
import { RoomArt } from '../components/roomart';
import { Button, IconButton, Palette, StyleChip, T } from '../components/ui';
import { STYLES, styleOf } from '../lib/catalog';
import { useStore } from '../lib/store';
import { C } from '../lib/theme';

export default function Sample() {
  const insets = useSafeAreaInsets();
  const { settings } = useStore();
  const [id, setId] = useState(settings.style);
  const style = styleOf(id);
  return (
    <View style={{ flex: 1 }}>
      <ScrollView contentContainerStyle={{ paddingTop: insets.top + 10, paddingHorizontal: 20, paddingBottom: 24 }}>
        <IconButton label="Back" onPress={() => router.back()}>
          <Back />
        </IconButton>
        <Text accessibilityRole="header" style={[T.h1, { marginTop: 16 }]}>
          Sample room
        </Text>
        <Text style={[T.body, { marginTop: 4, marginBottom: 16 }]}>One drawn living room in every style. Free to play with.</Text>
        <View style={{ aspectRatio: 4 / 3 }}>
          <Compare before={<RoomArt look="before" />} after={<RoomArt look={id} />} afterLabel={style.name} />
        </View>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 12, marginTop: 16 }}>
          {STYLES.map(x => (
            <StyleChip key={x.id} style={x} on={id === x.id} onPress={() => setId(x.id)} />
          ))}
        </View>
        <Text style={[T.h2, { marginTop: 24, marginBottom: 10 }]}>{style.name} colours</Text>
        <Palette swatches={style.swatches} />
      </ScrollView>
      <View style={{ paddingHorizontal: 20, paddingTop: 12, paddingBottom: insets.bottom + 12, borderTopWidth: 1, borderTopColor: C.line }}>
        <Button label={`Try ${style.name} on my room`} onPress={() => router.replace({ pathname: '/new', params: { style: id } })} />
      </View>
    </View>
  );
}
