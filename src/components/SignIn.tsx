import { useEffect, useState } from "react";
import { ActivityIndicator, Alert, Pressable, StyleSheet, Text, View, useColorScheme } from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import * as AppleAuthentication from "expo-apple-authentication";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { appleAvailable, signInWithApple, skipSignIn, type Account } from "../lib/account";

const FINGERS = ["#ffad0a", "#00bfa5", "#ffffff", "#ff9ec4", "#8be37f"];

export function SignIn({ storeLive, onDone }: { storeLive: boolean; onDone: (a: Account) => void }) {
  const dark = useColorScheme() === "dark";
  const insets = useSafeAreaInsets();
  const [apple, setApple] = useState(false);
  const [busy, setBusy] = useState(false);
  useEffect(() => {
    appleAvailable().then(setApple);
  }, []);

  const withApple = async () => {
    setBusy(true);
    try {
      const a = await signInWithApple(storeLive);
      if (a) onDone(a);
    } catch {
      Alert.alert("Sign in didn't work", "Please try again, or skip for now. You can sign in later.");
    } finally {
      setBusy(false);
    }
  };
  const skip = async () => onDone(await skipSignIn());

  return (
    <View style={StyleSheet.absoluteFill}>
      <LinearGradient colors={["#7b5cff", "#ff4d8d", "#ff9a3d"]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={StyleSheet.absoluteFill} />
      <View style={[styles.top, { paddingTop: insets.top + 10 }]}>
        <Pressable accessibilityRole="button" onPress={skip} hitSlop={12} style={styles.skip}>
          <Text style={styles.skipT}>Skip</Text>
        </Pressable>
      </View>
      <View style={styles.middle}>
        <View style={styles.keys}>
          {FINGERS.map((c, i) => (
            <View key={i} style={[styles.key, { backgroundColor: c, height: 96 + (i % 2 ? 14 : 0) }]} />
          ))}
        </View>
        <Text style={styles.title}>Melo Piano</Text>
        <Text style={styles.sub}>Learn piano finger by finger.{"\n"}Great for kids and grown-ups alike.</Text>
      </View>
      <View style={[styles.bottom, { paddingBottom: insets.bottom + 24, backgroundColor: dark ? "#150e2e" : "#fff6ee" }]}>
        <Text style={[styles.why, { color: dark ? "#b7abd9" : "#6c5e8c" }]}>
          Sign in to keep Melo Plus with your Apple ID. Your streak and progress are saved on this phone either way.
        </Text>
        {busy ? (
          <ActivityIndicator style={{ height: 52 }} color="#7b5cff" />
        ) : apple ? (
          <AppleAuthentication.AppleAuthenticationButton
            buttonType={AppleAuthentication.AppleAuthenticationButtonType.SIGN_IN}
            buttonStyle={dark ? AppleAuthentication.AppleAuthenticationButtonStyle.WHITE : AppleAuthentication.AppleAuthenticationButtonStyle.BLACK}
            cornerRadius={16}
            style={styles.appleBtn}
            onPress={withApple}
          />
        ) : null}
        <Pressable accessibilityRole="button" onPress={skip} style={styles.later}>
          <Text style={[styles.laterT, { color: dark ? "#f7f2ff" : "#24164a" }]}>Skip for now</Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  top: { flexDirection: "row", justifyContent: "flex-end", paddingHorizontal: 20 },
  skip: { backgroundColor: "rgba(255,255,255,0.22)", borderRadius: 999, paddingHorizontal: 16, paddingVertical: 8 },
  skipT: { color: "#fff", fontWeight: "800", fontSize: 15 },
  middle: { flex: 1, alignItems: "center", justifyContent: "center", paddingHorizontal: 28 },
  keys: { flexDirection: "row", gap: 9, alignItems: "flex-start" },
  key: { width: 34, borderRadius: 12 },
  title: { color: "#fff", fontSize: 40, fontWeight: "800", marginTop: 26 },
  sub: { color: "rgba(255,255,255,0.92)", fontSize: 17, textAlign: "center", marginTop: 10, lineHeight: 24 },
  bottom: { borderTopLeftRadius: 30, borderTopRightRadius: 30, paddingHorizontal: 24, paddingTop: 26, gap: 12 },
  why: { fontSize: 14, textAlign: "center", lineHeight: 20, marginBottom: 4 },
  appleBtn: { height: 52, alignSelf: "stretch" },
  later: { height: 50, alignItems: "center", justifyContent: "center" },
  laterT: { fontSize: 16, fontWeight: "700" },
});
