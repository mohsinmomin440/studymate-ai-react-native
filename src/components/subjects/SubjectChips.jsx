import { useSubjects } from '@/lib/queries';
import Chips from '@/components/ui/Chips';

// Choose a subject, or none.
export default function SubjectChips({ value, onChange }) {
  const subjects = useSubjects();
  const options = [
    { value: null, title: 'None' },
    ...(subjects.data ?? []).map((subject) => ({ value: subject.id, title: subject.name })),
  ];
  return <Chips label="Subject" options={options} value={value} onChange={onChange} />;
}
