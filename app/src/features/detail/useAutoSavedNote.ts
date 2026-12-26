import {useCallback, useEffect, useRef, useState} from 'react';
import {AppState} from 'react-native';
import * as localDb from '@/shared/localDb';
import {FindRecord} from '@/shared/types';

const PAUSE_MS = 600;

/**
 * Saves the note as he types: after a short pause, and right away when he
 * leaves the rock or the app. Nothing depends on tapping out of the box.
 */
export function useAutoSavedNote(item: FindRecord | null) {
  const [note, setNoteText] = useState(item?.note ?? '');
  const unsaved = useRef<{id: string; text: string} | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const id = item?.id;

  const flush = useCallback(() => {
    if (timer.current) clearTimeout(timer.current);
    const pending = unsaved.current;
    unsaved.current = null;
    if (pending) {
      localDb.updateFind(pending.id, {note: pending.text.trim() || null}).catch(() => {
        unsaved.current ??= pending; // try again on the next save
      });
    }
  }, []);

  useEffect(() => {
    // Only reset the text when switching to a different find.
    setNoteText(item?.note ?? '');
    const sub = AppState.addEventListener('change', state => {
      if (state !== 'active') flush();
    });
    return () => {
      sub.remove();
      flush();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id, flush]);

  const setNote = (text: string) => {
    setNoteText(text);
    if (!id) return;
    unsaved.current = {id, text};
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(flush, PAUSE_MS);
  };

  return {note, setNote, flush};
}
