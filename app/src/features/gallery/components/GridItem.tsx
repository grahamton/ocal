import React from 'react';
import {StyleSheet, Text, TouchableOpacity, View, Image} from 'react-native';
import {Ionicons} from '@expo/vector-icons';
import {FindRecord} from '@/shared/types';
import {PHOTO_MISSING} from '@/shared/storageService';
import {ThemeColors} from '@/shared/ThemeContext';

interface Props {
  item: FindRecord;
  isSelected?: boolean;
  cardWidth: number;
  colors: ThemeColors;
  onPress: () => void;
  onLongPress?: () => void;
}

const noNameLabel = ({status, aiError}: FindRecord) => {
  if (aiError === PHOTO_MISSING) return 'No photo';
  if (status === 'ai_analysis_failed') return 'Al needs another try';
  if (status === 'cataloged' || status === 'archived') return 'Unnamed rock';
  return aiError ? 'Waiting for Al' : 'Al is looking...';
};

export function GridItem({
  item,
  isSelected = false,
  cardWidth,
  colors,
  onPress,
  onLongPress,
}: Props) {
  const aiResult = item.card ?? null;
  const displayLabel = item.label || aiResult?.name || noNameLabel(item);

  return (
    <TouchableOpacity
      style={[
        styles.tile,
        {
          width: cardWidth,
          backgroundColor: colors.card,
          borderColor: isSelected ? colors.accent : colors.border,
        },
        isSelected && {borderWidth: 3},
      ]}
      activeOpacity={0.85}
      accessibilityRole="button"
      accessibilityLabel={`${displayLabel}${item.favorite ? ', favorite' : ''}`}
      onLongPress={onLongPress}
      onPress={onPress}>
      {item.aiError === PHOTO_MISSING ? (
        <View style={[styles.image, styles.noPhoto]}>
          <Ionicons name="image-outline" size={56} color={colors.textSecondary} />
        </View>
      ) : (
        <Image source={{uri: item.photoUri}} style={styles.image} />
      )}

      {item.favorite && (
        <View style={styles.favoriteBadge}>
          <Ionicons name="star" size={24} color="#fbbf24" />
        </View>
      )}

      {isSelected && (
        <View style={styles.selectionOverlay}>
          <Ionicons name="checkmark-circle" size={32} color={colors.accent} />
        </View>
      )}

      <View style={styles.cardBody}>
        <Text
          style={[styles.titleText, {color: colors.text}]}
          numberOfLines={3}>
          {displayLabel}
        </Text>
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  tile: {
    borderRadius: 16,
    overflow: 'hidden',
    borderWidth: 2,
    backgroundColor: '#fff',
    elevation: 4,
    shadowColor: '#000',
    shadowOffset: {width: 0, height: 2},
    shadowOpacity: 0.1,
    shadowRadius: 4,
    marginBottom: 12,
  },
  image: {
    width: '100%',
    aspectRatio: 1,
  },
  noPhoto: {alignItems: 'center', justifyContent: 'center'},
  favoriteBadge: {
    position: 'absolute',
    top: 8,
    left: 8,
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(0,0,0,0.6)',
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 5,
  },
  selectionOverlay: {
    position: 'absolute',
    top: 8,
    right: 8,
    backgroundColor: '#fff',
    borderRadius: 20,
    zIndex: 10,
  },
  cardBody: {
    padding: 12,
    gap: 4,
  },
  titleText: {
    fontWeight: '800',
    fontSize: 18,
    fontFamily: 'Outfit_800ExtraBold',
  },
});
