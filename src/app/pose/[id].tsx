import { router, useLocalSearchParams } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import React from 'react';
import { ScrollView, useWindowDimensions, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { PencilRing, PoseArt } from '../../components/PoseArt';
import { Button, IconButton, Row, T } from '../../components/ui';
import { getPose, PRO_COUNT } from '../../data/poses';
import { usePro } from '../../lib/pro';
import { useStore } from '../../lib/store';
import { C } from '../../lib/theme';

export default function PosePage() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const pose = getPose(id);
  const { data, toggleSaved } = useStore();
  const { isPro } = usePro();
  const inset = useSafeAreaInsets();
  const { width, height } = useWindowDimensions();
  if (!pose)
    return (
      <View style={{ flex: 1, padding: 24, justifyContent: 'center', gap: 16 }}>
        <T k="head">This pose is not in the library.</T>
        <Button label="Back to poses" onPress={() => router.replace('/')} />
      </View>
    );
  const locked = !pose.free && !isPro;
  const saved = data.saved.includes(pose.id);
  const w = Math.min(width - 80, height * 0.36);
  return (
    <View style={{ flex: 1, backgroundColor: C.paper, paddingTop: inset.top }}>
      <StatusBar style="dark" />
      <Row style={{ justifyContent: 'space-between', paddingHorizontal: 10 }}>
        <IconButton name="back" label="Back" onPress={() => router.back()} />
        <IconButton name="ring" label={saved ? 'Remove from saved' : 'Save pose'} active={saved} color={C.wax} caption={saved ? 'Saved' : 'Save'} onPress={() => toggleSaved(pose.id)} style={{ paddingHorizontal: 10 }} />
      </Row>
      <ScrollView contentContainerStyle={{ paddingHorizontal: 24, paddingBottom: 24 }}>
        <View style={{ alignSelf: 'center', backgroundColor: C.film, paddingHorizontal: 10, paddingVertical: 16, borderRadius: 3, marginTop: 8 }}>
          <View style={{ backgroundColor: C.sheet, borderRadius: 2, overflow: 'hidden' }}><PoseArt id={pose.id} width={w} stroke={2.6} /></View>
          {saved && <View pointerEvents="none" style={{ position: 'absolute', left: 10, top: 16 }}><PencilRing width={w} /></View>}
        </View>
        <T k="title" accessibilityRole="header" style={{ marginTop: 22 }}>{pose.name}</T>
        <View style={{ marginTop: 12, gap: 8 }}>
          {pose.steps.map((s, i) => (
            <Row key={s} style={{ alignItems: 'flex-start', gap: 12 }}>
              <T k="strong" color={C.wax} style={{ width: 14, lineHeight: 24 }}>{i + 1}</T>
              <T style={{ flex: 1 }}>{s}</T>
            </Row>
          ))}
        </View>
        <T color={C.mute} style={{ marginTop: 14 }}>{pose.camera}</T>
      </ScrollView>
      <View style={{ paddingHorizontal: 24, paddingBottom: Math.max(inset.bottom, 14), paddingTop: 8 }}>
        {locked ? (
          <Button tone="wax" label={`Unlock this and ${PRO_COUNT - 1} more`} onPress={() => router.push('/paywall')} />
        ) : (
          <Button label="Use this pose" onPress={() => router.push({ pathname: '/camera', params: { pose: pose.id } })} />
        )}
      </View>
    </View>
  );
}
