import Check from 'lucide-react-native/icons/check';
import Pencil from 'lucide-react-native/icons/pencil';
import { Pressable, Text, View } from 'react-native';
import { makeStyles, useTheme } from '@/context/settings';
import { success } from '@/lib/haptics';
import { radius, space } from '@/lib/theme';

// A line with a round tick box. Used for tasks and chapters.
export default function CheckRow({ title, note, noteColor, done, busy, onToggle, onEdit }) {
  const { colors, text } = useTheme();
  const styles = useStyles();
  return (
    <View style={styles.row}>
      <Pressable
        onPress={() => {
          if (!done) success();
          onToggle();
        }}
        disabled={busy}
        style={styles.main}
        accessibilityRole="checkbox"
        accessibilityLabel={title}
        aria-checked={done}
      >
        <View style={[styles.box, done && styles.boxDone]}>
          {done && <Check size={16} color={colors.white} strokeWidth={3} />}
        </View>
        <View style={styles.words}>
          <Text style={[text.bodyMedium, done && styles.titleDone]}>{title}</Text>
          {note ? <Text style={[text.small, { color: noteColor ?? colors.muted }]}>{note}</Text> : null}
        </View>
      </Pressable>
      {onEdit && (
        <Pressable
          onPress={onEdit}
          style={styles.edit}
          accessibilityRole="button"
          accessibilityLabel={`Edit ${title}`}
        >
          <Pencil size={18} color={colors.muted} />
        </Pressable>
      )}
    </View>
  );
}

const useStyles = makeStyles(({ colors }) => ({
  row: { flexDirection: 'row', alignItems: 'center' },
  main: {
    flex: 1,
    minHeight: 52,
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.md,
    paddingVertical: space.sm,
  },
  words: { flex: 1 },
  box: {
    width: 26,
    height: 26,
    borderRadius: radius.round,
    borderWidth: 2,
    borderColor: colors.line,
    alignItems: 'center',
    justifyContent: 'center',
  },
  boxDone: { backgroundColor: colors.sign, borderColor: colors.sign },
  titleDone: { color: colors.muted, textDecorationLine: 'line-through' },
  edit: { width: 48, height: 48, alignItems: 'center', justifyContent: 'center' },
}));
