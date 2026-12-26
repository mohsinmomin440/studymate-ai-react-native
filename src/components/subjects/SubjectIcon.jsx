import { LinearGradient } from 'expo-linear-gradient';
import { StyleSheet } from 'react-native';
import { SUBJECT_ICONS, toHex } from '@/lib/subjectLook';
import { useTheme } from '@/context/settings';
import { darker, isLightColor } from '@/lib/study/metro';
import { radius } from '@/lib/theme';

// The sign of a line: an icon on the subject's color.
export default function SubjectIcon({ icon, color }) {
  const { colors } = useTheme();
  const Icon = SUBJECT_ICONS[icon] ?? SUBJECT_ICONS.book;
  const line = toHex(color);
  return (
    <LinearGradient
      colors={[line, darker(line)]}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 1 }}
      style={styles.sign}
    >
      <Icon size={22} color={isLightColor(line) ? colors.onWhite : colors.white} />
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  sign: {
    width: 52,
    height: 52,
    borderRadius: radius.button,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
