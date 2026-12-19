import * as Clipboard from 'expo-clipboard';
import { Image } from 'expo-image';
import * as MediaLibrary from 'expo-media-library/legacy';
import { router, useLocalSearchParams } from 'expo-router';
import * as Sharing from 'expo-sharing';
import React, { useEffect, useRef, useState } from 'react';
import { Alert, Animated, Easing, Platform, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { captureRef } from 'react-native-view-shot';
import { Back, Mark, Sparkle } from '../../components/icons';
import { IconButton, PrimaryButton, tap } from '../../components/ui';
import { usePro } from '../../lib/pro';
import { useStore } from '../../lib/store';
import { describe } from '../../lib/styles';
import { C, F } from '../../lib/theme';

export default function LookScreen() {
  const insets = useSafeAreaInsets();
  const { id } = useLocalSearchParams<{ id: string }>();
  const { getLook, retryLook, deleteLook, settings } = useStore();
  const { isPro } = usePro();
  const look = getLook(id);
  const [showBefore, setShowBefore] = useState(false);
  const card = useRef<any>(null);

  if (!look) {
    return (
      <View style={[st.center, { paddingTop: insets.top }]}>
        <Text style={st.body}>This look was deleted.</Text>
        <PrimaryButton label="Back" onPress={() => router.back()} style={{ marginTop: 20, alignSelf: 'stretch', marginHorizontal: 30 }} />
      </View>
    );
  }

  const info = describe(look.shapeId, look.colourId);
  const done = look.status === 'done' && !!look.after;
  const shown = done && !showBefore ? look.after! : look.before;

  const save = async () => {
    if (!look.after) return;
    const perm = await MediaLibrary.requestPermissionsAsync(true);
    if (!perm.granted) return Alert.alert('Photos access is off', 'Allow Maneva to add photos in Settings to save your look.');
    await MediaLibrary.saveToLibraryAsync(look.after);
    Alert.alert('Saved', 'Your look is in your Photos.');
  };

  const share = async () => {
    if (!look.after) return;
    if (!(await Sharing.isAvailableAsync())) return;
    await Sharing.shareAsync(look.after, { mimeType: 'image/jpeg', dialogTitle: 'Share your look' });
  };

  const shareCard = async () => {
    try {
      const uri = await captureRef(card, { format: 'jpg', quality: 0.92, result: 'tmpfile' });
      await Sharing.shareAsync(uri, { mimeType: 'image/jpeg', dialogTitle: 'Send this to your stylist' });
    } catch {
      Alert.alert('Could not make the card', 'Please try again.');
    }
  };

  const copyNotes = async () => {
    await Clipboard.setStringAsync(`${info.title}\n${info.ask.join('\n')}`);
    Alert.alert('Copied', 'Paste it into a message to your salon.');
  };

  const retry = async () => {
    if (!isPro && settings.freeLeft <= 0) return router.push({ pathname: '/paywall', params: { from: 'limit' } });
    const r = await retryLook(look.id, settings.uid);
    if (!r.ok && r.reason === 'free_used') router.push({ pathname: '/paywall', params: { from: 'limit' } });
  };

  const remove = () =>
    Alert.alert('Delete this look?', 'It will be removed from this phone.', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: () => {
          deleteLook(look.id);
          router.back();
        },
      },
    ]);

  return (
    <View style={{ flex: 1, backgroundColor: C.bg }}>
      <ScrollView contentContainerStyle={{ paddingTop: insets.top + 8, paddingBottom: insets.bottom + 40, paddingHorizontal: 20 }}>
        <View style={st.top}>
          <IconButton label="Back" onPress={() => router.back()}>
            <Back />
          </IconButton>
          <Text style={st.title} numberOfLines={1}>
            {look.title}
          </Text>
          <View style={{ width: 44 }} />
        </View>

        <Pressable
          onPressIn={() => done && setShowBefore(true)}
          onPressOut={() => setShowBefore(false)}
          style={st.frame}
          accessibilityLabel={done ? 'Hold to see your photo before' : 'Your photo'}
        >
          <Image source={{ uri: shown }} style={StyleSheet.absoluteFill} contentFit="cover" transition={250} />
          {look.status === 'making' ? <Styling /> : null}
          {done ? (
            <View style={st.tag}>
              <Text style={st.tagText}>{showBefore ? 'Before' : look.demo ? 'Demo' : 'After'}</Text>
            </View>
          ) : null}
        </Pressable>
        {done ? <Text style={st.hold}>{look.demo ? 'Test version: this shows your own photo, the AI service is not connected yet.' : 'Press and hold the photo to see your hair now.'}</Text> : null}

        {look.status === 'failed' ? (
          <View style={st.failed}>
            <Text style={st.failedText}>{look.error || 'This look did not work. Please try again.'}</Text>
            <PrimaryButton label="Try again" onPress={retry} style={{ marginTop: 14 }} />
          </View>
        ) : null}

        {done ? (
          <>
            <View style={st.actions}>
              <Action label="Save" onPress={save} />
              <Action label="Share" onPress={share} />
              <Action label="Copy notes" onPress={copyNotes} />
            </View>

            <Text style={st.section}>Your salon card</Text>
            <Text style={st.body}>Show this to your stylist so you both picture the same cut.</Text>

            <View ref={card} collapsable={false} style={st.card}>
              <View style={st.cardHead}>
                <Mark size={18} />
                <Text style={st.cardBrand}>Maneva</Text>
                <Text style={st.cardKicker}>SALON CARD</Text>
              </View>
              <View style={st.cardImgs}>
                <Image source={{ uri: look.after! }} style={st.cardAfter} contentFit="cover" />
                <View style={{ flex: 1, gap: 8 }}>
                  <Image source={{ uri: look.before }} style={st.cardBefore} contentFit="cover" />
                  <Text style={st.cardSmall}>Now</Text>
                </View>
              </View>
              <Text style={st.cardTitle}>{look.title}</Text>
              <Text style={st.cardAsk}>ASK FOR</Text>
              {info.ask.map(a => (
                <View key={a} style={st.askRow}>
                  <View style={st.askDot} />
                  <Text style={st.askText}>{a}</Text>
                </View>
              ))}
            </View>
            <PrimaryButton label="Send the card to my salon" onPress={shareCard} style={{ marginTop: 16 }} />
          </>
        ) : null}

        <Pressable onPress={remove} hitSlop={8} style={{ alignSelf: 'center', marginTop: 26 }}>
          <Text style={st.delete}>Delete this look</Text>
        </Pressable>
      </ScrollView>
    </View>
  );
}

function Action({ label, onPress }: { label: string; onPress: () => void }) {
  return (
    <Pressable onPress={() => (tap(), onPress())} style={({ pressed }) => [st.action, pressed && { opacity: 0.7 }]}>
      <Text style={st.actionText}>{label}</Text>
    </Pressable>
  );
}

const LINES = ['Reading your face shape…', 'Styling your hair…', 'Adding the finishing touches…'];

function Styling() {
  const pulse = useRef(new Animated.Value(0)).current;
  const [i, setI] = useState(0);
  useEffect(() => {
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(pulse, { toValue: 1, duration: 1100, easing: Easing.inOut(Easing.quad), useNativeDriver: Platform.OS !== 'web' }),
        Animated.timing(pulse, { toValue: 0, duration: 1100, easing: Easing.inOut(Easing.quad), useNativeDriver: Platform.OS !== 'web' }),
      ]),
    );
    loop.start();
    const t = setInterval(() => setI(x => (x + 1) % LINES.length), 2600);
    return () => {
      loop.stop();
      clearInterval(t);
    };
  }, [pulse]);
  return (
    <View style={[StyleSheet.absoluteFill, st.styling]}>
      <Animated.View style={{ opacity: pulse.interpolate({ inputRange: [0, 1], outputRange: [0.5, 1] }), transform: [{ scale: pulse.interpolate({ inputRange: [0, 1], outputRange: [0.9, 1.1] }) }] }}>
        <Sparkle size={30} />
      </Animated.View>
      <Text style={st.stylingText}>{LINES[i]}</Text>
      <Text style={st.stylingSub}>This takes about 10 seconds</Text>
    </View>
  );
}

const st = StyleSheet.create({
  center: { flex: 1, backgroundColor: C.bg, alignItems: 'center', justifyContent: 'center' },
  top: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 14 },
  title: { flex: 1, textAlign: 'center', color: C.text, fontFamily: F.semi, fontSize: 16, marginHorizontal: 10 },
  frame: { width: '100%', aspectRatio: 3 / 4, borderRadius: 26, overflow: 'hidden', backgroundColor: C.surface2 },
  tag: { position: 'absolute', top: 14, left: 14, backgroundColor: 'rgba(30,20,22,0.62)', borderRadius: 10, paddingHorizontal: 10, paddingVertical: 5 },
  tagText: { color: '#fff', fontFamily: F.semi, fontSize: 12, letterSpacing: 0.4 },
  hold: { color: C.faint, fontFamily: F.body, fontSize: 13, textAlign: 'center', marginTop: 10 },
  styling: { backgroundColor: 'rgba(30,20,22,0.45)', alignItems: 'center', justifyContent: 'center', gap: 12 },
  stylingText: { color: '#fff', fontFamily: F.serif, fontSize: 22 },
  stylingSub: { color: 'rgba(255,255,255,0.8)', fontFamily: F.body, fontSize: 13 },
  failed: { backgroundColor: C.surface, borderRadius: 20, padding: 16, marginTop: 16, borderWidth: 1, borderColor: C.line },
  failedText: { color: C.text, fontFamily: F.body, fontSize: 15, lineHeight: 21 },
  actions: { flexDirection: 'row', gap: 10, marginTop: 16 },
  action: { flex: 1, backgroundColor: C.surface, borderRadius: 14, paddingVertical: 13, alignItems: 'center', borderWidth: 1, borderColor: C.line },
  actionText: { color: C.text, fontFamily: F.semi, fontSize: 14 },
  section: { color: C.text, fontFamily: F.serif, fontSize: 22, marginTop: 30 },
  body: { color: C.dim, fontFamily: F.body, fontSize: 14, lineHeight: 20, marginTop: 4 },
  card: { backgroundColor: '#FFFFFF', borderRadius: 24, padding: 16, marginTop: 14, borderWidth: 1, borderColor: C.line },
  cardHead: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 12 },
  cardBrand: { color: C.text, fontFamily: F.serif, fontSize: 16, flex: 1 },
  cardKicker: { color: C.rose, fontFamily: F.semi, fontSize: 11, letterSpacing: 1.3 },
  cardImgs: { flexDirection: 'row', gap: 10 },
  cardAfter: { flex: 2.2, aspectRatio: 3 / 4, borderRadius: 16, backgroundColor: C.surface2 },
  cardBefore: { width: '100%', aspectRatio: 3 / 4, borderRadius: 12, backgroundColor: C.surface2 },
  cardSmall: { color: C.faint, fontFamily: F.medium, fontSize: 12, textAlign: 'center' },
  cardTitle: { color: C.text, fontFamily: F.serif, fontSize: 22, marginTop: 14 },
  cardAsk: { color: C.rose, fontFamily: F.semi, fontSize: 11, letterSpacing: 1.3, marginTop: 10, marginBottom: 6 },
  askRow: { flexDirection: 'row', gap: 10, marginTop: 4 },
  askDot: { width: 6, height: 6, borderRadius: 3, backgroundColor: C.gold, marginTop: 7 },
  askText: { flex: 1, color: C.text, fontFamily: F.body, fontSize: 14, lineHeight: 20 },
  delete: { color: C.faint, fontFamily: F.medium, fontSize: 14 },
});
