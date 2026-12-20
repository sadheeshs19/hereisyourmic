import * as ImagePicker from 'expo-image-picker';
import { Alert, Linking } from 'react-native';

// Opens the camera or the photo library and returns the chosen photo's address.
export async function pickPhoto(source: 'camera' | 'library'): Promise<string | null> {
  if (source === 'camera') {
    const perm = await ImagePicker.requestCameraPermissionsAsync();
    if (!perm.granted) {
      Alert.alert('La cámara está desactivada', 'Activa la cámara para Bocado en Ajustes, o elige una foto de tu galería.', [
        { text: 'Ahora no', style: 'cancel' },
        { text: 'Abrir Ajustes', onPress: () => Linking.openSettings() },
      ]);
      return null;
    }
    const r = await ImagePicker.launchCameraAsync({ mediaTypes: ['images'], quality: 0.85 });
    return r.canceled ? null : (r.assets[0]?.uri ?? null);
  }
  const r = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ['images'], quality: 0.85 });
  return r.canceled ? null : (r.assets[0]?.uri ?? null);
}
