import * as ImagePicker from 'expo-image-picker';
import { Alert, Linking } from 'react-native';

export async function pickPhoto(source: 'camera' | 'library'): Promise<string | null> {
  try {
    if (source === 'camera') {
      const perm = await ImagePicker.requestCameraPermissionsAsync();
      if (!perm.granted) {
        Alert.alert('Camera is off', 'Turn on the camera for Roomlark in Settings, or choose a photo instead.', [
          { text: 'Not now', style: 'cancel' },
          { text: 'Open Settings', onPress: () => Linking.openSettings() },
        ]);
        return null;
      }
    }
    const open = source === 'camera' ? ImagePicker.launchCameraAsync : ImagePicker.launchImageLibraryAsync;
    const r = await open({ mediaTypes: ['images'], quality: 0.9 });
    return r.canceled ? null : (r.assets[0]?.uri ?? null);
  } catch {
    Alert.alert('No photo', source === 'camera' ? 'The camera isn’t available. Choose a photo instead.' : 'We couldn’t open that photo. Try another one.');
    return null;
  }
}
