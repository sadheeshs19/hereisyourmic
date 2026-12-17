import * as MediaLibrary from 'expo-media-library/legacy';
import { router, useLocalSearchParams } from 'expo-router';
import * as Sharing from 'expo-sharing';
import { useVideoPlayer, VideoView } from 'expo-video';
import React, { useState } from 'react';
import { Alert, Linking, Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { PrimaryButton, tap } from '../components/ui';
import { C, F } from '../lib/theme';

export default function Review() {
  const insets = useSafeAreaInsets();
  const { uri } = useLocalSearchParams<{ uri: string; id: string }>();
  const [saved, setSaved] = useState(false);
  const [busy, setBusy] = useState(false);
  const player = useVideoPlayer(uri, p => {
    p.loop = true;
    p.play();
  });

  const save = async () => {
    setBusy(true);
    try {
      const perm = await MediaLibrary.requestPermissionsAsync(true);
      if (!perm.granted) {
        Alert.alert('Photos access is off', 'Allow Glint to add videos to your Photos in Settings.', [
          { text: 'Not now', style: 'cancel' },
          { text: 'Open Settings', onPress: () => Linking.openSettings() },
        ]);
        return;
      }
      await MediaLibrary.saveToLibraryAsync(uri);
      setSaved(true);
    } catch (e: any) {
      Alert.alert('Could not save', e?.message ?? 'Please try again.');
    } finally {
      setBusy(false);
    }
  };

  const share = async () => {
    tap();
    if (!(await Sharing.isAvailableAsync())) return;
    await Sharing.shareAsync(uri, { mimeType: 'video/mp4', dialogTitle: 'Share your video' });
  };

  return (
    <View style={{ flex: 1, backgroundColor: '#000' }}>
      <VideoView player={player} style={StyleSheet.absoluteFill} contentFit="cover" nativeControls={false} />
      <View style={[st.top, { paddingTop: insets.top + 10 }]}>
        <Text style={st.title}>Nice take</Text>
      </View>
      <View style={[st.bottom, { paddingBottom: insets.bottom + 18 }]}>
        <PrimaryButton label={saved ? 'Saved to Photos' : 'Save to Photos'} onPress={saved ? () => {} : save} loading={busy} />
        <View style={st.row}>
          <Pressable onPress={share} style={({ pressed }) => [st.secondary, pressed && { opacity: 0.7 }]}>
            <Text style={st.secondaryText}>Share</Text>
          </Pressable>
          <Pressable
            onPress={() => {
              tap();
              router.back();
            }}
            style={({ pressed }) => [st.secondary, pressed && { opacity: 0.7 }]}
          >
            <Text style={st.secondaryText}>Record again</Text>
          </Pressable>
        </View>
        <Pressable onPress={() => router.dismissTo('/')} hitSlop={10}>
          <Text style={st.done}>Done</Text>
        </Pressable>
      </View>
    </View>
  );
}

const st = StyleSheet.create({
  top: { position: 'absolute', top: 0, left: 0, right: 0, alignItems: 'center' },
  title: { color: C.text, fontFamily: F.serif, fontSize: 24, textShadowColor: 'rgba(0,0,0,0.6)', textShadowRadius: 12 },
  bottom: { position: 'absolute', left: 0, right: 0, bottom: 0, paddingHorizontal: 20, paddingTop: 30, backgroundColor: 'rgba(0,0,0,0.45)' },
  row: { flexDirection: 'row', gap: 10, marginTop: 10 },
  secondary: { flex: 1, height: 52, borderRadius: 16, backgroundColor: 'rgba(255,255,255,0.12)', alignItems: 'center', justifyContent: 'center' },
  secondaryText: { color: C.text, fontFamily: F.semi, fontSize: 15 },
  done: { color: C.dim, fontFamily: F.medium, fontSize: 14, textAlign: 'center', marginTop: 16 },
});
