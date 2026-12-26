import * as Location from 'expo-location';
import {logger} from '@/shared/LogService';

const TEN_MINUTES = 10 * 60 * 1000;

/** Where he is now, or null. Never holds up saving a photo for long. */
export const getCaptureLocation = async (): Promise<Location.LocationObject | null> => {
  try {
    const {status} = await Location.getForegroundPermissionsAsync();
    if (status !== 'granted') return null;
    // An older fix could be from home or yesterday's beach.
    const last = await Location.getLastKnownPositionAsync({maxAge: TEN_MINUTES});
    if (last) return last;
    // expo-location has no timeout option, so race it.
    return await Promise.race([
      Location.getCurrentPositionAsync({accuracy: Location.Accuracy.Balanced}),
      new Promise<null>(resolve => setTimeout(() => resolve(null), 3000)),
    ]);
  } catch (error) {
    logger.error('Capture location failed', {error});
    return null;
  }
};
