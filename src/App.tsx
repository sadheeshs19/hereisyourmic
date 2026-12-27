import { useCallback, useEffect, useRef, useState } from "react";
import { Platform, StyleSheet, View, useColorScheme } from "react-native";
import { StatusBar } from "expo-status-bar";
import * as SplashScreen from "expo-splash-screen";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { WebView as RNWebView, type WebViewMessageEvent, type WebViewProps } from "react-native-webview";
import type { ComponentType, Ref } from "react";
import { PAGE_HTML } from "./page";

// The library types resolve its props to never with this TypeScript version, so give the component its real props here.
type WebHandle = { reload: () => void };
const WebView = RNWebView as unknown as ComponentType<WebViewProps & { ref?: Ref<WebHandle> }>;

SplashScreen.preventAutoHideAsync().catch(() => {});

// All lesson progress (stars, speeds, modes) lives in one saved object, keyed the way the page names it.
const STORE_KEY = "melo:store:v1";
type Store = Record<string, string>;

export default function App() {
  const scheme = useColorScheme();
  const [store, setStore] = useState<Store | null>(null);
  const pending = useRef<Store>({});
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const web = useRef<WebHandle>(null);

  // never keep the splash screen up if the page is slow to say it is ready
  useEffect(() => {
    const t = setTimeout(() => SplashScreen.hideAsync().catch(() => {}), 4000);
    return () => clearTimeout(t);
  }, []);

  useEffect(() => {
    AsyncStorage.getItem(STORE_KEY)
      .then((raw) => {
        try {
          const parsed = raw ? JSON.parse(raw) : {};
          setStore(parsed && typeof parsed === "object" ? parsed : {});
        } catch {
          setStore({});
        }
      })
      .catch(() => setStore({}));
  }, []);

  const save = useCallback(() => {
    timer.current = null;
    AsyncStorage.setItem(STORE_KEY, JSON.stringify(pending.current)).catch(() => {});
  }, []);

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
      if (typeof msg.k !== "string" || !msg.k.startsWith("fwp:") || msg.k.length > 40) return;
      if (msg.type === "set" && typeof msg.v === "string" && msg.v.length < 200000) pending.current[msg.k] = msg.v;
      else if (msg.type === "remove") delete pending.current[msg.k];
      else return;
      if (!timer.current) timer.current = setTimeout(save, 400);
    },
    [save]
  );

  useEffect(() => {
    if (store) pending.current = { ...store };
  }, [store]);

  if (!store) return <View style={[styles.fill, { backgroundColor: scheme === "dark" ? "#150e2e" : "#fff6ee" }]} />;

  const boot = `window.__MELO_STORE = ${JSON.stringify(store)}; true;`;
  return (
    <View style={[styles.fill, { backgroundColor: scheme === "dark" ? "#150e2e" : "#fff6ee" }]}>
      <StatusBar style={scheme === "dark" ? "light" : "dark"} />
      <WebView
        ref={web}
        style={styles.fill}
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
        decelerationRate={Platform.OS === "ios" ? "normal" : undefined}
        onContentProcessDidTerminate={() => web.current?.reload()}
      />
    </View>
  );
}

const styles = StyleSheet.create({ fill: { flex: 1 } });
