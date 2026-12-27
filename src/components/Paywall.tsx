import { useEffect, useState } from "react";
import { ActivityIndicator, Linking, Pressable, ScrollView, StyleSheet, Text, View, useColorScheme } from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { usePro, type Plan } from "../lib/pro";
import { LEGAL } from "../lib/legal";

const FINGERS = ["#ffad0a", "#00bfa5", "#7b5cff", "#ff4d8d", "#3fc23a"];
const PERKS = [
  { c: FINGERS[3], t: "Every level", d: "Levels 2 and 3: scales, rhythm, both hands and chords" },
  { c: FINGERS[0], t: "The whole song library", d: "Ode to Joy, Canon in D, Für Elise, Brahms' Lullaby and more" },
  { c: FINGERS[1], t: "Learn together", d: "Easy for children to follow, satisfying for grown-ups" },
  { c: FINGERS[2], t: "Checks and stars", d: "Short checks show what you really know" },
];

export function Paywall({ onClose }: { onClose: () => void }) {
  const dark = useColorScheme() === "dark";
  const insets = useSafeAreaInsets();
  const { plans, plansState, reloadPlans, purchase, restore, storeLive, testMode, isPro } = usePro();
  const [pick, setPick] = useState<Plan["id"]>("annual");
  const [busy, setBusy] = useState(false);
  const chosen = plans.find((p) => p.id === pick) ?? plans[0];

  useEffect(() => {
    if (isPro) onClose();
  }, [isPro, onClose]);

  const ink = dark ? "#f7f2ff" : "#24164a";
  const muted = dark ? "#b7abd9" : "#6c5e8c";
  const card = dark ? "#211a45" : "#ffffff";
  const canBuy = (storeLive && plansState === "ready" && !!chosen?.pkg) || testMode;
  const trial = chosen?.trial;
  const cta = trial ? `Start my free ${trial}` : "Continue";
  const fine = trial
    ? `${trial} free, then ${chosen?.price}. Cancel anytime in your App Store settings at least 24 hours before the trial ends and you won't be charged.`
    : `${chosen?.price ?? ""}. Renews automatically until you cancel in your App Store settings, at least 24 hours before the end of the period.`;

  const buy = async () => {
    if (!chosen || busy) return;
    setBusy(true);
    const ok = await purchase(chosen);
    setBusy(false);
    if (ok) onClose();
  };

  return (
    <View style={[StyleSheet.absoluteFill, { backgroundColor: dark ? "#150e2e" : "#fff6ee" }]}>
      <LinearGradient
        colors={dark ? ["#2a1452", "#150e2e"] : ["#ffe0ef", "#fff6ee"]}
        style={StyleSheet.absoluteFill}
      />
      <ScrollView
        contentContainerStyle={{ paddingTop: insets.top + 12, paddingBottom: insets.bottom + 20, paddingHorizontal: 22, alignItems: "center" }}
        bounces={false}
      >
        <View style={styles.topRow}>
          <Pressable accessibilityRole="button" accessibilityLabel="Close" hitSlop={14} onPress={onClose} style={[styles.close, { backgroundColor: card }]}>
            <Text style={[styles.closeX, { color: muted }]}>✕</Text>
          </Pressable>
        </View>
        <View style={styles.keys}>
          {FINGERS.map((c, i) => (
            <View key={c} style={[styles.key, { backgroundColor: c, height: 64 + (i % 2 ? 10 : 0) }]} />
          ))}
        </View>
        <Text style={[styles.title, { color: ink }]}>Unlock all of Melo Piano</Text>
        <Text style={[styles.sub, { color: muted }]}>Every lesson and every song, for everyone in the family who plays on this phone.</Text>

        <View style={{ alignSelf: "stretch", marginTop: 18, gap: 12 }}>
          {PERKS.map((p) => (
            <View key={p.t} style={styles.perk}>
              <View style={[styles.dot, { backgroundColor: p.c }]} />
              <View style={{ flex: 1 }}>
                <Text style={[styles.perkT, { color: ink }]}>{p.t}</Text>
                <Text style={[styles.perkD, { color: muted }]}>{p.d}</Text>
              </View>
            </View>
          ))}
        </View>

        <View style={{ alignSelf: "stretch", marginTop: 22, gap: 10 }}>
          {plans.map((p) => {
            const on = p.id === chosen?.id;
            return (
              <Pressable
                key={p.id}
                accessibilityRole="radio"
                accessibilityState={{ selected: on }}
                onPress={() => setPick(p.id)}
                style={[styles.plan, { backgroundColor: card, borderColor: on ? "#7b5cff" : dark ? "#3a2f69" : "#ecdff3" }]}
              >
                <View style={[styles.radio, { borderColor: on ? "#7b5cff" : muted }]}>{on ? <View style={styles.radioIn} /> : null}</View>
                <View style={{ flex: 1 }}>
                  <Text style={[styles.planT, { color: ink }]}>{p.title}</Text>
                  <Text style={[styles.planP, { color: muted }]}>
                    {p.trial ? `${p.trial} free, then ${p.price}` : p.price}
                  </Text>
                </View>
                {p.id === "annual" && p.perMonth ? (
                  <View style={styles.tag}>
                    <Text style={styles.tagT}>{p.perMonth.replace(" / month", "/mo")}</Text>
                  </View>
                ) : null}
              </Pressable>
            );
          })}
        </View>

        {plansState === "loading" ? <ActivityIndicator style={{ marginTop: 16 }} color="#7b5cff" /> : null}
        {plansState === "error" && !testMode ? (
          <Pressable onPress={reloadPlans} style={{ marginTop: 12 }}>
            <Text style={[styles.link, { color: "#7b5cff" }]}>Prices could not load. Tap to try again.</Text>
          </Pressable>
        ) : null}

        <Pressable accessibilityRole="button" disabled={!canBuy || busy} onPress={buy} style={{ alignSelf: "stretch", marginTop: 18, opacity: canBuy ? 1 : 0.5 }}>
          <LinearGradient colors={["#ff5f8f", "#ff9a3d"]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={styles.cta}>
            {busy ? <ActivityIndicator color="#fff" /> : <Text style={styles.ctaT}>{cta}</Text>}
          </LinearGradient>
        </Pressable>
        <Text style={[styles.fine, { color: muted }]}>{fine}</Text>
        {testMode ? <Text style={[styles.fine, { color: muted }]}>Test build: Continue unlocks Melo Plus without paying.</Text> : null}

        <View style={styles.links}>
          <Pressable onPress={() => restore()} hitSlop={8}>
            <Text style={[styles.link, { color: muted }]}>Restore purchases</Text>
          </Pressable>
          <Pressable onPress={() => Linking.openURL(LEGAL.terms)} hitSlop={8}>
            <Text style={[styles.link, { color: muted }]}>Terms of Use</Text>
          </Pressable>
          <Pressable onPress={() => Linking.openURL(LEGAL.privacy)} hitSlop={8}>
            <Text style={[styles.link, { color: muted }]}>Privacy Policy</Text>
          </Pressable>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  topRow: { alignSelf: "stretch", flexDirection: "row", justifyContent: "flex-end" },
  close: { width: 34, height: 34, borderRadius: 17, alignItems: "center", justifyContent: "center" },
  closeX: { fontSize: 15, fontWeight: "700" },
  keys: { flexDirection: "row", gap: 7, alignItems: "flex-start", marginTop: 4 },
  key: { width: 26, borderRadius: 9 },
  title: { fontSize: 28, fontWeight: "800", textAlign: "center", marginTop: 18 },
  sub: { fontSize: 15, textAlign: "center", marginTop: 8, lineHeight: 21 },
  perk: { flexDirection: "row", gap: 12, alignItems: "flex-start" },
  dot: { width: 14, height: 14, borderRadius: 7, marginTop: 4 },
  perkT: { fontSize: 16, fontWeight: "700" },
  perkD: { fontSize: 14, lineHeight: 19 },
  plan: { flexDirection: "row", alignItems: "center", gap: 12, borderWidth: 2, borderRadius: 18, paddingVertical: 14, paddingHorizontal: 16 },
  radio: { width: 22, height: 22, borderRadius: 11, borderWidth: 2, alignItems: "center", justifyContent: "center" },
  radioIn: { width: 11, height: 11, borderRadius: 6, backgroundColor: "#7b5cff" },
  planT: { fontSize: 17, fontWeight: "800" },
  planP: { fontSize: 14, marginTop: 2 },
  tag: { backgroundColor: "#7b5cff", borderRadius: 999, paddingHorizontal: 10, paddingVertical: 4 },
  tagT: { color: "#fff", fontSize: 12, fontWeight: "800" },
  cta: { borderRadius: 18, paddingVertical: 17, alignItems: "center" },
  ctaT: { color: "#fff", fontSize: 18, fontWeight: "800" },
  fine: { fontSize: 12, textAlign: "center", marginTop: 10, lineHeight: 17 },
  links: { flexDirection: "row", gap: 18, marginTop: 14, flexWrap: "wrap", justifyContent: "center" },
  link: { fontSize: 13, fontWeight: "600", textDecorationLine: "underline" },
});
