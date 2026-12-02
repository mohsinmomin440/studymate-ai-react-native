import { useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { deleteSubject, saveSubject } from '@/api/subjects';
import { useSave } from '@/lib/queries';
import { SUBJECT_COLORS, SUBJECT_ICONS, toHex } from '@/lib/subjectLook';
import { makeStyles, useTheme } from '@/context/settings';
import { radius, space } from '@/lib/theme';
import Button from '@/components/ui/Button';
import DeleteButton from '@/components/ui/DeleteButton';
import ErrorText from '@/components/ui/ErrorText';
import Input from '@/components/ui/Input';
import Sheet from '@/components/ui/Sheet';

// Add a subject, or edit the given one.
export default function SubjectSheet({ subject, onClose, onSaved, onDeleted }) {
  const { colors, text } = useTheme();
  const styles = useStyles();
  const [name, setName] = useState(subject?.name ?? '');
  const [color, setColor] = useState(Number(subject?.color_hex ?? SUBJECT_COLORS[0]));
  const [icon, setIcon] = useState(subject?.icon_name ?? 'book');
  const [error, setError] = useState('');

  const save = useSave(saveSubject, ['subjects', 'tasks'], (id) => {
    onClose();
    onSaved?.(id);
  });
  // Everything else loses its link to a deleted subject, so load it again too.
  const remove = useSave(
    deleteSubject,
    ['subjects', 'tasks', 'exams', 'notes', 'decks'],
    onDeleted
  );

  function check() {
    if (!name.trim()) {
      setError('Enter a subject name.');
      return;
    }
    save.mutate({ id: subject?.id, name: name.trim(), color_hex: color, icon_name: icon });
  }

  return (
    <Sheet title={subject ? 'Edit subject' : 'New subject'} onClose={onClose}>
      <Input
        label="Subject name"
        placeholder="Example: DBMS"
        value={name}
        onChangeText={setName}
        error={error}
        maxLength={140}
      />

      <View style={styles.group}>
        <Text style={text.bodyMedium}>Color</Text>
        <View style={styles.options}>
          {SUBJECT_COLORS.map((option, index) => (
            <Pressable
              key={option}
              onPress={() => setColor(option)}
              style={[styles.option, option === color && styles.selected]}
              accessibilityRole="radio"
              accessibilityLabel={`Color ${index + 1}`}
              aria-checked={option === color}
            >
              <View style={[styles.dot, { backgroundColor: toHex(option) }]} />
            </Pressable>
          ))}
        </View>
      </View>

      <View style={styles.group}>
        <Text style={text.bodyMedium}>Icon</Text>
        <View style={styles.options}>
          {Object.entries(SUBJECT_ICONS).map(([option, Icon]) => (
            <Pressable
              key={option}
              onPress={() => setIcon(option)}
              style={[styles.option, option === icon && styles.selected]}
              accessibilityRole="radio"
              accessibilityLabel={`Icon ${option}`}
              aria-checked={option === icon}
            >
              <Icon size={22} color={colors.ink} />
            </Pressable>
          ))}
        </View>
      </View>

      <ErrorText error={save.error ?? remove.error} />
      <Button title="Save subject" onPress={check} loading={save.isPending} />
      {subject && (
        <DeleteButton
          title="Delete subject"
          question={`Delete ${subject.name} and all its chapters? Its tasks, exams, notes and flashcards stay without a subject.`}
          onDelete={() => remove.mutate(subject.id)}
          loading={remove.isPending}
        />
      )}
    </Sheet>
  );
}

const useStyles = makeStyles(({ colors }) => ({
  group: { gap: space.sm },
  options: { flexDirection: 'row', flexWrap: 'wrap', gap: space.sm },
  option: {
    width: 48,
    height: 48,
    borderRadius: radius.button,
    borderWidth: 2.5,
    borderColor: 'transparent',
    backgroundColor: colors.soft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  selected: { borderColor: colors.accent },
  dot: { width: 28, height: 28, borderRadius: radius.round },
}));
