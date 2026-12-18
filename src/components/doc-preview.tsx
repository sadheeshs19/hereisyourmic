import { WebView } from 'react-native-webview';

export function DocPreview({ html, height }: { html: string; height: number }) {
  return (
    <WebView
      originWhitelist={['about:blank']}
      source={{ html }}
      style={{ height, backgroundColor: 'transparent' }}
      scalesPageToFit
      javaScriptEnabled={false}
      setSupportMultipleWindows={false}
      showsVerticalScrollIndicator={false}
    />
  );
}
