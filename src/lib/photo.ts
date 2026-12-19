import * as ImagePicker from 'expo-image-picker';
import { Alert, Linking } from 'react-native';

// Opens the camera (front) or the photo library and returns the chosen photo's address.
export async function pickPhoto(source: 'camera' | 'library'): Promise<string | null> {
  if (source === 'camera') {
    const perm = await ImagePicker.requestCameraPermissionsAsync();
    if (!perm.granted) {
      Alert.alert('Camera is off for Maneva', 'Allow the camera in Settings to take a selfie, or choose a photo instead.', [
        { text: 'Not now', style: 'cancel' },
        { text: 'Open Settings', onPress: () => Linking.openSettings() },
      ]);
      return null;
    }
    const r = await ImagePicker.launchCameraAsync({ mediaTypes: ['images'], cameraType: ImagePicker.CameraType.front, quality: 0.9, allowsEditing: true, aspect: [3, 4] });
    return r.canceled ? null : r.assets[0]?.uri ?? null;
  }
  const r = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ['images'], quality: 0.9, allowsEditing: true, aspect: [3, 4] });
  return r.canceled ? null : r.assets[0]?.uri ?? null;
}
