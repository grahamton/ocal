import {useCallback, useEffect, useState} from 'react';
import {AppState} from 'react-native';
import {useFocusEffect} from 'expo-router';

/**
 * True only while the camera screen is showing and the app is open. The camera
 * is taken down otherwise and started fresh, because one kept alive through a
 * phone lock can come back with a black picture (seen on a Galaxy S24).
 */
export function useCameraOnScreen(): boolean {
  const [focused, setFocused] = useState(false);
  const [appOpen, setAppOpen] = useState(AppState.currentState !== 'background');

  useFocusEffect(
    useCallback(() => {
      setFocused(true);
      return () => setFocused(false);
    }, []),
  );

  useEffect(() => {
    const sub = AppState.addEventListener('change', state => setAppOpen(state !== 'background'));
    return () => sub.remove();
  }, []);

  return focused && appOpen;
}
