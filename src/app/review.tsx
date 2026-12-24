import { Image } from 'expo-image';
import * as MediaLibrary from 'expo-media-library';
import { router, useLocalSearchParams } from 'expo-router';
import * as Sharing from 'expo-sharing';
import { StatusBar } from 'expo-status-bar';
import React, { useState } from 'react';
import { Alert, Linking, useWindowDimensions, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Button, IconButton, Row, T } from '../components/ui';
import { getPose } from '../data/poses';
import { useStore } from '../lib/store';
import { C } from '../lib/theme';

export default function Review() {
  const { uri, pose: poseId } = useLocalSearchParams<{ uri: string; pose?: string }>();
  const pose = getPose(poseId);
  const { data, toggleSaved } = useStore();
  const inset = useSafeAreaInsets();
  const { width, height } = useWindowDimensions();
  const [state, setState] = useState<'idle' | 'saving' | 'saved'>('idle');
  const w = Math.min(width, ((height - inset.top - 280) * 3) / 4);

  const save = async () => {
    setState('saving');
    try {
      const p = await MediaLibrary.requestPermissionsAsync(true); // add-only: Poselle never reads the library
      if (!p.granted) {
        setState('idle');
        Alert.alert('Poselle cannot save to Photos yet', 'Allow adding photos in iPhone Settings, or use Share instead.', [
          { text: 'Not now', style: 'cancel' },
          { text: 'Open Settings', onPress: () => Linking.openSettings() },
        ]);
        return;
      }
      await MediaLibrary.Asset.create(uri);
      setState('saved');
    } catch {
      setState('idle');
      Alert.alert('The photo was not saved', 'Check that your iPhone has free space, then try again.');
    }
  };
  const retake = () => router.back();
  const leave = () => {
    if (state === 'saved') return retake();
    Alert.alert('Delete this photo?', 'It has not been saved to Photos.', [
      { text: 'Keep', style: 'cancel' },
      { text: 'Delete', style: 'destructive', onPress: retake },
    ]);
  };

  return (
    <View style={{ flex: 1, backgroundColor: C.ink, paddingTop: inset.top }}>
      <StatusBar style="light" />
      <Row style={{ height: 52, paddingHorizontal: 8, justifyContent: 'space-between' }}>
        <IconButton name="back" label="Back to camera" color="#fff" onPress={leave} />
        {pose && (
          <IconButton name="ring" color={data.saved.includes(pose.id) ? '#FF7DA1' : '#fff'} label={data.saved.includes(pose.id) ? 'Remove pose from saved' : 'Save this pose'}
            caption={data.saved.includes(pose.id) ? 'Pose saved' : 'Save pose'} onPress={() => toggleSaved(pose.id)} style={{ paddingHorizontal: 10 }} />
        )}
      </Row>
      <Image source={{ uri }} accessibilityLabel="Your photo" contentFit="cover" style={{ width: w, aspectRatio: 3 / 4, alignSelf: 'center', backgroundColor: '#000' }} />
      <View style={{ flex: 1, justifyContent: 'center', paddingHorizontal: 24, paddingBottom: Math.max(inset.bottom, 12), gap: 10 }}>
        <Button tone="wax" label={state === 'saved' ? 'Saved to Photos' : 'Save to Photos'} busy={state === 'saving'} disabled={state === 'saved'} onPress={save} />
        <Row style={{ gap: 10 }}>
          <Button tone="film" label="Retake" onPress={retake} style={{ flex: 1 }} />
          <Button tone="film" label="Share" onPress={() => Sharing.shareAsync(uri).catch(() => {})} style={{ flex: 1 }} />
        </Row>
        <T k="small" color={C.onFilm} style={{ textAlign: 'center' }}>The outline and grid are not in your photo.</T>
      </View>
    </View>
  );
}
