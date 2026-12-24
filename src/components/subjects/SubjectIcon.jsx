import { StyleSheet, View } from 'react-native';
import { SUBJECT_ICONS, toHex } from '@/lib/subjectLook';
import { useTheme } from '@/context/settings';
import { isLightColor } from '@/lib/study/metro';
import { radius } from '@/lib/theme';

// The sign of a line: an icon on the subject's color.
export default function SubjectIcon({ icon, color }) {
  const { colors } = useTheme();
  const Icon = SUBJECT_ICONS[icon] ?? SUBJECT_ICONS.book;
  const line = toHex(color);
  return (
    <View style={[styles.sign, { backgroundColor: line }]}>
      <Icon size={22} color={isLightColor(line) ? colors.onWhite : colors.white} />
    </View>
  );
}

const styles = StyleSheet.create({
  sign: {
    width: 48,
    height: 48,
    borderRadius: radius.button,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
