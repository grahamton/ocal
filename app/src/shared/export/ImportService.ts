import * as FileSystem from 'expo-file-system/legacy';
import {addFind, addSession, getFind, updateFind} from '@/shared/localDb';
import {BackupFind, restorePhoto} from '@/shared/export/backupPhotos';
import {PHOTO_MISSING, photoExists} from '@/shared/storageService';
import {FindRecord} from '@/shared/types';

type OldGuess = {best_guess?: {label?: string; category?: string}};
type OldFind = FindRecord & {synced?: boolean; aiData?: (OldGuess & {result?: OldGuess}) | null};

/**
 * Finds from the old app carry `aiData` instead of a rock card. Keep the old
 * name, drop the bulky old data, and leave them for him to ask Al about one by
 * one rather than sending the whole catalog.
 */
const fromBackup = (find: OldFind): FindRecord => {
  if (!('aiData' in find) && !('synced' in find)) return find;
  const {aiData, synced: _synced, ...rest} = find;
  const guess = (aiData?.result ?? aiData)?.best_guess;
  return {
    ...rest,
    label: rest.label || guess?.label || 'Unnamed rock',
    category: rest.category || guess?.category || null,
    status: 'cataloged',
  };
};

export class ImportService {
  /**
   * Restores finds (with their photos) and sessions from a backup JSON file.
   * Additive: it doesn't wipe existing data, and backups without photos work too.
   */
  async restoreBackup(
    uri: string,
  ): Promise<{success: boolean; count: number; missingPhotos: number; error?: string}> {
    try {
      const jsonContent = await FileSystem.readAsStringAsync(uri);
      const data = JSON.parse(jsonContent);

      if (!data.finds || !Array.isArray(data.finds)) {
        throw new Error('Invalid backup format: missing finds array');
      }

      let count = 0;
      let missingPhotos = 0;

      for (const find of data.finds as BackupFind[]) {
        try {
          if (!find.id) continue;
          // Don't overwrite a rock Al has already looked at in this app. Only
          // bring back its photo if that went missing.
          const existing = await getFind(find.id);
          if (existing?.card) {
            if (find.photoBase64 && !(await photoExists(existing.photoUri))) {
              const {photoUri} = await restorePhoto(find);
              await updateFind(find.id, {photoUri});
              count++;
            }
            continue;
          }
          const record = fromBackup(await restorePhoto(find));
          if (!(await photoExists(record.photoUri))) {
            missingPhotos++;
            if (!record.card) {
              record.status = 'ai_analysis_failed';
              record.aiError = PHOTO_MISSING;
            }
          }
          await addFind(record);
          count++;
        } catch (e) {
          console.warn(`Skipping duplicate or invalid find ${find.id}`, e);
        }
      }

      if (data.sessions && Array.isArray(data.sessions)) {
        for (const session of data.sessions) {
          try {
            if (session.id) await addSession(session);
          } catch (e) {
            console.warn(`Skipping duplicate session ${session.id}`, e);
          }
        }
      }

      return {success: true, count, missingPhotos};
    } catch (error) {
      const msg = error instanceof Error ? error.message : String(error);
      return {success: false, count: 0, missingPhotos: 0, error: msg};
    }
  }
}

export const importService = new ImportService();
