import * as FileSystem from 'expo-file-system/legacy';
import {deleteFinds, getAllFinds} from '@/shared/localDb';

/**
 * True only when we are sure the photo is gone. A failed check on one of our
 * own photos throws instead, so a glitch can never get a rock deleted.
 */
const photoIsGone = async (uri?: string | null): Promise<boolean> => {
  if (!uri) return true;
  if (!uri.startsWith('file:')) return false;
  const ours = uri.startsWith(FileSystem.documentDirectory ?? 'file:');
  try {
    return !(await FileSystem.getInfoAsync(uri)).exists;
  } catch (error) {
    // Android refuses to look inside another app's folder (the old Ocal).
    if (ours) throw error;
    return true;
  }
};

export const findPhotolessRocks = async (): Promise<string[]> => {
  const ids: string[] = [];
  for (const find of await getAllFinds()) {
    if (await photoIsGone(find.photoUri)) ids.push(find.id);
  }
  return ids;
};

/** Checks again right before deleting, and returns how many were removed. */
export const removePhotolessRocks = async (): Promise<number> => {
  const ids = await findPhotolessRocks();
  await deleteFinds(ids);
  return ids.length;
};
