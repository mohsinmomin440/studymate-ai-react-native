import * as DocumentPicker from 'expo-document-picker';
import { useRouter } from 'expo-router';
import Camera from 'lucide-react-native/icons/camera';
import FileText from 'lucide-react-native/icons/file-text';
import PenLine from 'lucide-react-native/icons/pen-line';
import Upload from 'lucide-react-native/icons/upload';
import { useState } from 'react';
import { Text, View } from 'react-native';
import { addPdf } from '@/api/notes';
import { useNotes, useSave } from '@/lib/queries';
import { makeStyles, useTheme } from '@/context/settings';
import { space } from '@/lib/theme';
import PhotoNoteSheet from '@/components/notes/PhotoNoteSheet';
import Button from '@/components/ui/Button';
import ErrorText from '@/components/ui/ErrorText';
import LinkRow from '@/components/ui/LinkRow';
import QueryState from '@/components/ui/QueryState';

// Notes of one subject. subjectId null: notes without a subject.
export default function NotesList({ subjectId }) {
  const { text } = useTheme();
  const styles = useStyles();
  const router = useRouter();
  const notes = useNotes();
  const [photo, setPhoto] = useState(false);
  const list = notes.data?.filter((note) => note.subject_id === subjectId) ?? [];

  const openNote = (id) => router.push(`/note/${id}`);
  const upload = useSave((file) => addPdf(file, subjectId), ['notes'], openNote);

  async function choosePdf() {
    const result = await DocumentPicker.getDocumentAsync({ type: 'application/pdf', base64: false });
    if (!result.canceled) upload.mutate(result.assets[0]);
  }

  return (
    <View style={styles.box}>
      <Text style={text.heading} accessibilityRole="header">
        {subjectId ? 'Notes' : 'Notes without a subject'}
      </Text>
      <QueryState query={notes}>
        {list.length === 0 && (
          <Text style={[text.body, styles.empty]}>Write a note, take a photo or upload a PDF to use AI on it.</Text>
        )}
        {list.map((note) => (
          <LinkRow
            key={note.id}
            icon={note.doc_type === 'pdf' ? FileText : PenLine}
            title={note.title}
            note={note.doc_type === 'pdf' ? 'PDF' : 'Text note'}
            onPress={() => openNote(note.id)}
          />
        ))}
      </QueryState>

      {subjectId && (
        <>
          <ErrorText error={upload.error} />
          <View style={styles.buttons}>
            <Button
              title="Write note"
              type="plain"
              icon={PenLine}
              onPress={() => router.push(`/edit-note?subjectId=${subjectId}`)}
            />
            <Button title="From photo" type="plain" icon={Camera} onPress={() => setPhoto(true)} />
            <Button
              title={upload.isPending ? 'Reading PDF' : 'Upload PDF'}
              type="plain"
              icon={Upload}
              onPress={choosePdf}
              loading={upload.isPending}
            />
          </View>
          {photo && (
            <PhotoNoteSheet subjectId={subjectId} onClose={() => setPhoto(false)} onSaved={openNote} />
          )}
        </>
      )}
    </View>
  );
}

const useStyles = makeStyles(({ colors }) => ({
  box: { gap: space.md, marginTop: space.sm },
  empty: { color: colors.muted },
  buttons: { flexDirection: 'row', flexWrap: 'wrap', gap: space.sm },
}));
