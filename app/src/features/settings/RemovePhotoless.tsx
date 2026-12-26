import React, {useEffect, useState} from 'react';
import {Alert, StyleSheet, Text, TouchableOpacity, View} from 'react-native';
import {useTheme} from '@/shared/ThemeContext';
import {subscribeToFinds} from '@/shared/localDb';
import {logger} from '@/shared/LogService';
import {findPhotolessRocks, removePhotolessRocks} from '@/shared/photolessRocks';

const rocks = (n: number) => (n === 1 ? '1 rock' : `${n} rocks`);

/** Only shows up when there are rocks whose photos are gone. */
export function RemovePhotoless() {
  const {colors} = useTheme();
  const [count, setCount] = useState(0);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    let live = true;
    const fail = (error: unknown) => logger.error('Photoless rock check failed', {error});
    const recount = () => {
      findPhotolessRocks()
        .then(ids => live && setCount(ids.length))
        .catch(fail);
    };
    const unsubscribe = subscribeToFinds(recount, fail);
    return () => {
      live = false;
      unsubscribe();
    };
  }, []);

  const remove = async () => {
    setBusy(true);
    try {
      const removed = await removePhotolessRocks();
      Alert.alert('Done', `Removed ${rocks(removed)}.`);
    } catch (error) {
      logger.error('Removing photoless rocks failed', {error});
      Alert.alert('That did not work', 'No rocks were removed. Please try again.');
    } finally {
      setBusy(false);
    }
  };

  const confirm = () =>
    Alert.alert(
      `Remove ${rocks(count)}?`,
      'Their photos are not on this phone. Their names and notes will be gone from Ocal for good. Rocks with photos will stay.',
      [
        {text: 'Keep them', style: 'cancel'},
        {text: 'Remove', style: 'destructive', onPress: remove},
      ],
    );

  if (count === 0) return null;
  return (
    <View style={styles.wrap}>
      <Text style={[styles.desc, {color: colors.textSecondary}]}>
        {rocks(count)} in your list {count === 1 ? 'has' : 'have'} no photo on this phone.
      </Text>
      <TouchableOpacity
        style={[styles.btn, {backgroundColor: colors.card, borderColor: colors.text}]}
        disabled={busy}
        onPress={confirm}
        accessibilityRole="button">
        <Text style={[styles.btnText, {color: colors.text}]}>Remove rocks with no photo</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {gap: 14, marginTop: 14},
  desc: {fontSize: 18, lineHeight: 26},
  btn: {
    minHeight: 60,
    borderRadius: 30,
    borderWidth: 2,
    paddingHorizontal: 20,
    paddingVertical: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  btnText: {fontSize: 20, fontWeight: '800', textAlign: 'center'},
});
