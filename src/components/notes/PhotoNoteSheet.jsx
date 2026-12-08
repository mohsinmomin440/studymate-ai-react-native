import { Text } from 'react-native';
import { addPhotoNote } from '@/api/notes';
import ErrorText from '@/components/ui/ErrorText';
import PhotoButtons from '@/components/ui/PhotoButtons';
import Sheet from '@/components/ui/Sheet';
import { useTheme } from '@/context/settings';
import { useSave } from '@/lib/queries';

// Makes a text note from a photo of a handwritten or printed page.
export default function PhotoNoteSheet({ subjectId, onClose, onSaved }) {
  const { text } = useTheme();
  const read = useSave(
    async (getPhoto) => {
      const photo = await getPhoto();
      return photo && addPhotoNote(photo, subjectId);
    },
    ['notes'],
    (noteId) => {
      if (!noteId) return; // no photo was chosen
      onClose();
      onSaved(noteId);
    }
  );

  return (
    <Sheet title="Note from a photo" onClose={onClose}>
      <Text style={text.body}>
        AI reads a handwritten or printed page and saves it as a text note. Keep the page flat and in good light.
      </Text>
      <PhotoButtons read={read} />
      <Text style={text.small}>The photo is sent to AI to read it. The app does not save the photo.</Text>
      <ErrorText error={read.error} />
    </Sheet>
  );
}
