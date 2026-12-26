import {StyleSheet, Text, TouchableOpacity} from 'react-native';
import {Ionicons} from '@expo/vector-icons';
import {useTheme} from '@/shared/ThemeContext';

type Props = {onPress: () => void};

/** Shown after a photo is saved, so he doesn't have to hunt for the rock. */
export function SeeRockButton({onPress}: Props) {
  const {colors} = useTheme();
  return (
    <TouchableOpacity
      style={[s.button, {backgroundColor: colors.accent}]}
      onPress={onPress}
      accessibilityRole="button">
      <Text style={[s.text, {color: colors.onAccent}]}>See what Al says</Text>
      <Ionicons name="arrow-forward" size={26} color={colors.onAccent} />
    </TouchableOpacity>
  );
}

const s = StyleSheet.create({
  button: {
    position: 'absolute',
    top: 12,
    left: 12,
    right: 12,
    minHeight: 64,
    borderRadius: 32,
    borderWidth: 2,
    borderColor: '#fff',
    paddingHorizontal: 18,
    paddingVertical: 8,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
  },
  text: {fontSize: 20, fontWeight: '800', flexShrink: 1, textAlign: 'center'},
});
