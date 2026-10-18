import * as ImagePicker from 'expo-image-picker';

const OPTIONS = { mediaTypes: ['images'], quality: 0.4, base64: true };

// Both return the photo, or null when the student closed the camera or the gallery.

export async function takePhoto() {
  const { granted } = await ImagePicker.requestCameraPermissionsAsync();
  if (!granted) throw new Error('Allow the camera in the phone settings, or choose a photo from the gallery.');
  const result = await ImagePicker.launchCameraAsync(OPTIONS);
  return result.canceled ? null : result.assets[0];
}

export async function choosePhoto() {
  const result = await ImagePicker.launchImageLibraryAsync(OPTIONS);
  return result.canceled ? null : result.assets[0];
}
