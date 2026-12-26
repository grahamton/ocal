import * as FileSystem from 'expo-file-system/legacy';
import {FindRecord} from '@/shared/types';
import {IMAGES_DIR, ensureImagesDir} from '@/shared/storageService';
import {logger} from '@/shared/LogService';

// A find as stored in a backup file: the record plus its photo's bytes,
// so the backup survives an uninstall (which deletes the photo files).
export type BackupFind = FindRecord & {photoBase64?: string};

/** Adds each find's photo to the backup. Missing photos are left out. */
export const withPhotos = async (
  finds: FindRecord[],
): Promise<BackupFind[]> => {
  const out: BackupFind[] = [];
  for (const find of finds) {
    try {
      const info = await FileSystem.getInfoAsync(find.photoUri);
      if (!info.exists) {
        out.push(find);
        continue;
      }
      const photoBase64 = await FileSystem.readAsStringAsync(find.photoUri, {
        encoding: FileSystem.EncodingType.Base64,
      });
      out.push({...find, photoBase64});
    } catch (error) {
      logger.error('Backup: could not read photo', {findId: find.id, error});
      out.push(find);
    }
  }
  return out;
};

/**
 * Writes a backed-up photo into this install's images folder and points the
 * find at it. Finds without photo bytes (older backups) come back unchanged.
 */
export const restorePhoto = async (find: BackupFind): Promise<FindRecord> => {
  const {photoBase64, ...record} = find;
  if (!photoBase64) return record;
  await ensureImagesDir();
  const photoUri = `${IMAGES_DIR}${record.id}.jpg`;
  await FileSystem.writeAsStringAsync(photoUri, photoBase64, {
    encoding: FileSystem.EncodingType.Base64,
  });
  return {...record, photoUri};
};
