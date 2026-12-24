import { useState } from 'react';
import { deleteExam, saveExam } from '@/api/exams';
import { useSave, useSubjects } from '@/lib/queries';
import Button from '@/components/ui/Button';
import Chips from '@/components/ui/Chips';
import DateField from '@/components/ui/DateField';
import DeleteButton from '@/components/ui/DeleteButton';
import ErrorText from '@/components/ui/ErrorText';
import Input from '@/components/ui/Input';
import ReminderSwitch, { saveWithReminder } from '@/components/reminders/ReminderSwitch';
import Sheet from '@/components/ui/Sheet';

// Add an exam, or edit the given one.
export default function ExamSheet({ exam, onClose }) {
  const subjects = useSubjects();

  const [title, setTitle] = useState(exam?.title ?? '');
  const [subjectId, setSubjectId] = useState(exam?.subject_id ?? null);
  const [date, setDate] = useState(exam ? new Date(exam.exam_at) : null);
  const [location, setLocation] = useState(exam?.location ?? '');
  const [remind, setRemind] = useState(exam?.reminder_enabled ?? true);
  const [errors, setErrors] = useState({});

  const save = useSave(saveWithReminder(saveExam), ['exams'], onClose);
  const remove = useSave(deleteExam, ['exams'], onClose);

  function check() {
    const found = {
      title: title.trim() ? '' : 'Write an exam name.',
      subject: subjectId ? '' : 'Choose a subject. Its chapters are the stops before the exam.',
      date: date ? '' : 'Choose the exam date.',
    };
    setErrors(found);
    if (found.title || found.subject || found.date) return;

    save.mutate({
      id: exam?.id,
      title: title.trim(),
      subject_id: subjectId,
      subject_name: subjects.data.find((subject) => subject.id === subjectId).name,
      exam_at: date.toISOString(),
      location: location.trim() || null,
      reminder_enabled: remind,
    });
  }

  return (
    <Sheet title={exam ? 'Edit exam' : 'New exam'} onClose={onClose}>
      <Input
        label="Exam name"
        placeholder="Example: Final exam"
        value={title}
        onChangeText={setTitle}
        error={errors.title}
        maxLength={200}
      />
      <Chips
        label="Subject"
        options={(subjects.data ?? []).map((subject) => ({ value: subject.id, title: subject.name }))}
        value={subjectId}
        onChange={setSubjectId}
        error={errors.subject}
      />
      <DateField label="Date and time" value={date} onChange={setDate} error={errors.date} />
      <Input
        label="Place (optional)"
        placeholder="Example: Hall 2"
        value={location}
        onChangeText={setLocation}
        maxLength={120}
      />
      <ReminderSwitch note="1 day before and 2 hours before" value={remind} onChange={setRemind} />

      <ErrorText error={save.error ?? remove.error} />
      <Button title="Save exam" onPress={check} loading={save.isPending} />
      {exam && (
        <DeleteButton
          title="Delete exam"
          question="Delete this exam?"
          onDelete={() => remove.mutate(exam.id)}
          loading={remove.isPending}
        />
      )}
    </Sheet>
  );
}
