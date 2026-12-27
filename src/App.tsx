import { useCallback, useEffect, useRef, useState } from "react";
import { Alert, StyleSheet, View, useColorScheme } from "react-native";
import type { ComponentType, Ref } from "react";
import { StatusBar } from "expo-status-bar";
import * as SplashScreen from "expo-splash-screen";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { WebView as RNWebView, type WebViewMessageEvent, type WebViewProps } from "react-native-webview";
import { PAGE_HTML } from "./page";
import { ProProvider, usePro } from "./lib/pro";
import { loadAccount, signOut, type Account } from "./lib/account";
import { SignIn } from "./components/SignIn";
import { Paywall } from "./components/Paywall";

// The library types resolve its props to never with this TypeScript version, so give the component its real props here.
type WebHandle = { reload: () => void; injectJavaScript: (js: string) => void };
const WebView = RNWebView as unknown as ComponentType<WebViewProps & { ref?: Ref<WebHandle> }>;

SplashScreen.preventAutoHideAsync().catch(() => {});

// All lesson progress (stars, speeds, streak days) lives in one saved object, keyed the way the page names it.
const STORE_KEY = "melo:store:v1";
type Store = Record<string, string>;

export default function App() {
  return (
    <SafeAreaProvider>
      <ProProvider>
        <Main />
      </ProProvider>
    </SafeAreaProvider>
  );
}

function Main() {
  const scheme = useColorScheme();
  const bg = scheme === "dark" ? "#150e2e" : "#fff6ee";
  const { isPro, storeLive } = usePro();
  const [store, setStore] = useState<Store | null>(null);
  const [account, setAccount] = useState<Account | null | undefined>(undefined);
  const [paywall, setPaywall] = useState(false);
  const pending = useRef<Store>({});
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const web = useRef<WebHandle>(null);

  // never keep the splash screen up if the page is slow to say it is ready
  useEffect(() => {
    const t = setTimeout(() => SplashScreen.hideAsync().catch(() => {}), 4000);
    return () => clearTimeout(t);
  }, []);

  useEffect(() => {
    loadAccount().then(setAccount);
    AsyncStorage.getItem(STORE_KEY)
      .then((raw) => {
        let parsed: Store = {};
        try {
          const p = raw ? JSON.parse(raw) : {};
          if (p && typeof p === "object") parsed = p;
        } catch {}
        pending.current = { ...parsed };
        setStore(parsed);
      })
      .catch(() => setStore({}));
  }, []);

  useEffect(() => {
    if (account === null) SplashScreen.hideAsync().catch(() => {});
  }, [account]);

  // tell the page when Melo Plus turns on or off
  useEffect(() => {
    web.current?.injectJavaScript(`window.meloSetPro && window.meloSetPro(${isPro ? "true" : "false"}); true;`);
  }, [isPro]);

  const save = useCallback(() => {
    timer.current = null;
    AsyncStorage.setItem(STORE_KEY, JSON.stringify(pending.current)).catch(() => {});
  }, []);

  const accountMenu = useCallback(() => {
    if (account?.kind === "apple") {
      Alert.alert("Signed in with Apple", "Your streak and progress stay on this phone if you sign out.", [
        { text: "Cancel", style: "cancel" },
        {
          text: "Sign out",
          style: "destructive",
          onPress: async () => {
            await signOut(storeLive);
            setAccount(null);
          },
        },
      ]);
    } else {
      Alert.alert("Not signed in", "Sign in with Apple to keep Melo Plus with your Apple ID.", [
        { text: "Not now", style: "cancel" },
        { text: "Sign in", onPress: async () => { await signOut(false); setAccount(null); } },
      ]);
    }
  }, [account, storeLive]);

  const onMessage = useCallback(
    (e: WebViewMessageEvent) => {
      let msg: { type?: string; k?: string; v?: string };
      try {
        msg = JSON.parse(e.nativeEvent.data);
      } catch {
        return;
      }
      if (msg.type === "ready") {
        SplashScreen.hideAsync().catch(() => {});
        return;
      }
      if (msg.type === "paywall") {
        if (!isPro) setPaywall(true);
        return;
      }
      if (msg.type === "account") {
        accountMenu();
        return;
      }
      if (typeof msg.k !== "string" || !msg.k.startsWith("fwp:") || msg.k.length > 40) return;
      if (msg.type === "set" && typeof msg.v === "string" && msg.v.length < 200000) pending.current[msg.k] = msg.v;
      else if (msg.type === "remove") delete pending.current[msg.k];
      else return;
      if (!timer.current) timer.current = setTimeout(save, 400);
    },
    [save, isPro, accountMenu]
  );

  if (!store || account === undefined) return <View style={[styles.fill, { backgroundColor: bg }]} />;
  if (account === null) return <SignIn storeLive={storeLive} onDone={setAccount} />;

  const boot = `window.__MELO_STORE = ${JSON.stringify(store)}; window.__MELO_PRO = ${isPro ? "true" : "false"}; true;`;
  return (
    <View style={[styles.fill, { backgroundColor: bg }]}>
      <StatusBar style={scheme === "dark" ? "light" : "dark"} />
      <WebView
        ref={web}
        style={[styles.fill, { backgroundColor: "transparent" }]}
        source={{ html: PAGE_HTML, baseUrl: "https://app.melopiano.local/" }}
        originWhitelist={["*"]}
        injectedJavaScriptBeforeContentLoaded={boot}
        onMessage={onMessage}
        onShouldStartLoadWithRequest={(req: { url: string }) => req.url.startsWith("https://app.melopiano.local") || req.url === "about:blank"}
        javaScriptEnabled
        allowsInlineMediaPlayback
        mediaPlaybackRequiresUserAction={false}
        bounces={false}
        overScrollMode="never"
        allowsLinkPreview={false}
        textInteractionEnabled={false}
        contentInsetAdjustmentBehavior="never"
        automaticallyAdjustContentInsets={false}
        setSupportMultipleWindows={false}
        hideKeyboardAccessoryView
        allowsBackForwardNavigationGestures={false}
        webviewDebuggingEnabled={__DEV__}
        containerStyle={{ backgroundColor: "transparent" }}
        onContentProcessDidTerminate={() => web.current?.reload()}
      />
      {paywall ? <Paywall onClose={() => setPaywall(false)} /> : null}
    </View>
  );
}

const styles = StyleSheet.create({ fill: { flex: 1 } });
