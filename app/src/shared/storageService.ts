import {Platform} from 'react-native';
import * as FileSystem from 'expo-file-system/legacy';
import * as MediaLibrary from 'expo-media-library';
import {createId} from '@/shared/id';
import {logger} from '@/shared/LogService';

// Local, offline-only replacement for the old Firebase Storage-backed
// upload. Photos are copied into the app's persistent document directory
// and referenced by their local file:// URI - nothing leaves the device.

export const IMAGES_DIR = `${FileSystem.documentDirectory}images/`;

export const ensureImagesDir = async (): Promise<void> => {
  const dirInfo = await FileSystem.getInfoAsync(IMAGES_DIR);
  if (!dirInfo.exists) {
    await FileSystem.makeDirectoryAsync(IMAGES_DIR, {intermediates: true});
  }
};

export const uploadImage = async (localFileUri: string): Promise<string> => {
  try {
    await ensureImagesDir();
    const filename = `${createId()}.jpg`;
    const destPath = `${IMAGES_DIR}${filename}`;

    logger.add('storage', `Copying image to local storage: ${destPath}`);
    await FileSystem.copyAsync({from: localFileUri, to: destPath});
    logger.add('storage', `Image saved successfully: ${destPath}`);
    return destPath;
  } catch (error) {
    logger.error('StorageService: Image save failed', {localFileUri, error});
    throw error;
  }
};

export const PHOTO_MISSING = 'The photo for this rock is not on this phone.';

/** False for photos left behind in the old app or on another phone. */
export const photoExists = async (uri?: string | null): Promise<boolean> => {
  if (!uri) return false;
  if (!uri.startsWith('file:')) return true; // web or content link: can't tell cheaply
  try {
    return (await FileSystem.getInfoAsync(uri)).exists;
  } catch {
    return false;
  }
};

/**
 * Keeps a second copy in the phone's Pictures/Ocal folder (set in patches/), so
 * losing the app does not lose the picture and Google Photos can back it up. Best effort: never blocks or fails a capture.
 */
export const copyToGallery = async (uri: string): Promise<void> => {
  try {
    // Android 13+ lets apps add photos without asking.
    if (Platform.OS !== 'android' || Number(Platform.Version) < 33) {
      const {granted} = await MediaLibrary.requestPermissionsAsync(true);
      if (!granted) return;
    }
    await MediaLibrary.saveToLibraryAsync(uri);
    logger.add('storage', 'Photo copied to gallery');
  } catch (error) {
    logger.error('StorageService: Gallery copy failed', {uri, error});
  }
};
