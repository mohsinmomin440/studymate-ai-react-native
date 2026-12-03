import { useMutation } from '@tanstack/react-query';
import { useState } from 'react';
import { Text } from 'react-native';
import { readChapters } from '@/api/ai';
import { addChapters } from '@/api/subjects';
import Button from '@/components/ui/Button';
import CheckRow from '@/components/ui/CheckRow';
import ErrorText from '@/components/ui/ErrorText';
import PhotoButtons from '@/components/ui/PhotoButtons';
import Sheet from '@/components/ui/Sheet';
import { useTheme } from '@/context/settings';
import { useSave } from '@/lib/queries';

// Makes the chapters of a subject from a photo of the syllabus.
export default function SyllabusSheet({ subjectId, nextOrder, onClose }) {
  const { text } = useTheme();
  // null: no photo yet, then a list of { title, wanted }
  const [chapters, setChapters] = useState(null);

  const read = useMutation({
    mutationFn: async (getPhoto) => {
      const photo = await getPhoto();
      return photo && readChapters(photo);
    },
    onSuccess: (titles) => {
      if (titles) setChapters(titles.map((title) => ({ title, wanted: true })));
    },
  });

  const wanted = (chapters ?? []).filter((chapter) => chapter.wanted).map((chapter) => chapter.title);
  const save = useSave(() => addChapters(subjectId, wanted, nextOrder), ['subjects'], onClose);

  function toggle(index) {
    setChapters(chapters.map((item, i) => (i === index ? { ...item, wanted: !item.wanted } : item)));
  }

  return (
    <Sheet title="Chapters from syllabus" onClose={onClose}>
      {!chapters && (
        <>
          <Text style={text.body}>
            Take a photo of the syllabus of this subject. AI finds the chapters, and you choose which ones to add.
          </Text>
          <PhotoButtons read={read} />
          <Text style={text.small}>The photo is sent to AI to read it. The app does not save the photo.</Text>
          <ErrorText error={read.error} />
        </>
      )}
      {chapters && (
        <>
          <Text style={text.body}>Remove the tick from a chapter you do not want.</Text>
          {chapters.map((chapter, index) => (
            <CheckRow
              key={index}
              title={chapter.title}
              done={chapter.wanted}
              strike={false}
              onToggle={() => toggle(index)}
            />
          ))}
          <ErrorText error={save.error} />
          <Button
            title={`Add ${wanted.length} ${wanted.length === 1 ? 'chapter' : 'chapters'}`}
            onPress={() => save.mutate()}
            loading={save.isPending}
            disabled={wanted.length === 0}
          />
          <Button title="Use another photo" type="link" onPress={() => setChapters(null)} disabled={save.isPending} />
        </>
      )}
    </Sheet>
  );
}
