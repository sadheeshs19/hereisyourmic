import { router, useLocalSearchParams } from 'expo-router';
import * as Sharing from 'expo-sharing';
import React from 'react';
import { Alert, Linking, Pressable, ScrollView, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Compare, DesignImage } from '../../components/compare';
import { Back, Share, Trash } from '../../components/icons';
import { Button, IconButton, Palette, T } from '../../components/ui';
import { roomName, styleOf } from '../../lib/catalog';
import { SUPPORT_EMAIL } from '../../lib/config';
import { fileUri } from '../../lib/files';
import { useStore } from '../../lib/store';
import { C } from '../../lib/theme';

export default function DesignScreen() {
  const insets = useSafeAreaInsets();
  const { id } = useLocalSearchParams<{ id: string }>();
  const { designs, remove, aiReady } = useStore();
  const d = designs.find(x => x.id === id);
  const leave = () => (router.canGoBack() ? router.back() : router.replace('/'));

  if (!d)
    return (
      <View style={{ flex: 1, padding: 20, paddingTop: insets.top + 60 }}>
        <Text style={T.h1}>This design is gone</Text>
        <Button label="Back to my designs" onPress={() => router.replace('/')} style={{ marginTop: 20 }} />
      </View>
    );

  const style = styleOf(d.style);
  const ai = d.kind === 'ai';
  const share = async () => {
    try {
      await Sharing.shareAsync(fileUri(d.after!), { mimeType: 'image/jpeg', UTI: 'public.jpeg' });
    } catch {
      Alert.alert('Couldn’t share', 'Please try again.');
    }
  };
  const del = () =>
    Alert.alert('Delete this design?', 'It will be removed from this iPhone. This can’t be undone.', [
      { text: 'Keep it', style: 'cancel' },
      { text: 'Delete', style: 'destructive', onPress: () => (leave(), remove(d.id)) },
    ]);
  const report = () =>
    Linking.openURL(`mailto:${SUPPORT_EMAIL}?subject=${encodeURIComponent('Problem with a Roomlark redesign')}&body=${encodeURIComponent(`What went wrong?\n\n\nStyle: ${style.name}, room: ${roomName(d.room)}`)}`).catch(() =>
      Alert.alert('No mail app', `Write to ${SUPPORT_EMAIL}`),
    );

  return (
    <View style={{ flex: 1 }}>
      <ScrollView contentContainerStyle={{ paddingTop: insets.top + 10, paddingHorizontal: 20, paddingBottom: 28 }}>
        <View style={{ flexDirection: 'row', gap: 10 }}>
          <IconButton label="Back" onPress={leave}>
            <Back />
          </IconButton>
          <View style={{ flex: 1 }} />
          {ai ? (
            <IconButton label="Save or share" onPress={share}>
              <Share />
            </IconButton>
          ) : null}
          <IconButton label="Delete" onPress={del}>
            <Trash />
          </IconButton>
        </View>
        <Text accessibilityRole="header" style={[T.h1, { marginTop: 16 }]}>
          {style.name}
        </Text>
        <Text style={[T.body, { marginBottom: 14 }]}>
          {roomName(d.room)}
          {ai ? (d.hd ? ', AI redesign in high resolution' : ', AI redesign') : ', colour preview'}
        </Text>
        <View style={{ aspectRatio: Math.max(0.7, Math.min(1.8, d.ratio)), marginHorizontal: -20 }}>
          <Compare radius={0} before={<DesignImage d={d} side="before" />} after={<DesignImage d={d} side="after" />} afterLabel={ai ? 'After' : 'Colours'} />
        </View>
        <Text style={[T.small, { marginTop: 10 }]}>
          {ai ? 'Made by AI from your photo. Check sizes and structure before you buy or build.' : `This preview tints your photo with the style’s colours. It doesn’t change furniture.${aiReady ? ' An AI redesign does.' : ''}`}
        </Text>

        <Text style={[T.h2, { marginTop: 24, marginBottom: 10 }]}>Colours to use</Text>
        <Palette swatches={style.swatches} />
        <Text style={[T.h2, { marginTop: 24, marginBottom: 6 }]}>Pieces that make the look</Text>
        {style.pieces.map((p, i) => (
          <Text key={p} style={[T.body, { color: C.text, paddingVertical: 11, borderTopWidth: i ? 1 : 0, borderTopColor: C.line }]}>
            {p}
          </Text>
        ))}
        {ai ? (
          <Pressable accessibilityRole="button" hitSlop={10} onPress={report} style={{ marginTop: 18, alignSelf: 'flex-start' }}>
            <Text style={T.link}>Report a problem with this image</Text>
          </Pressable>
        ) : null}
      </ScrollView>
      <View style={{ paddingHorizontal: 20, paddingTop: 12, paddingBottom: insets.bottom + 12, borderTopWidth: 1, borderTopColor: C.line }}>
        <Button label="Try another look on this photo" onPress={() => router.push({ pathname: '/new', params: { from: d.id } })} />
      </View>
    </View>
  );
}
