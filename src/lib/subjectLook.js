import BookOpen from 'lucide-react-native/icons/book-open';
import BriefcaseBusiness from 'lucide-react-native/icons/briefcase-business';
import Calculator from 'lucide-react-native/icons/calculator';
import Code from 'lucide-react-native/icons/code';
import Database from 'lucide-react-native/icons/database';
import FlaskConical from 'lucide-react-native/icons/flask-conical';
import Globe from 'lucide-react-native/icons/globe';
import Languages from 'lucide-react-native/icons/languages';
import Network from 'lucide-react-native/icons/network';
import Paintbrush from 'lucide-react-native/icons/paintbrush';

// Icons and colors a student can choose for a subject.
// The names and numbers match the ones already saved in the database.
export const SUBJECT_ICONS = {
  book: BookOpen,
  code: Code,
  math: Calculator,
  science: FlaskConical,
  database: Database,
  network: Network,
  language: Languages,
  business: BriefcaseBusiness,
  design: Paintbrush,
  globe: Globe,
};

// The first one is the blue of the app and is chosen for a new subject.
export const SUBJECT_COLORS = [
  0xff5c8bd7, 0xffdb1f2e, 0xff0a5bc4, 0xff00805a, 0xffffbe0b,
  0xff3fa6d6, 0xff34a0a2, 0xff5a4efc, 0xff6fbf4e, 0xfffa7671, 0xfff5a524, 0xffa63273, 0xff665a95,
];

// The database keeps a color as a number (0xFF3FA6D6). The screen needs "#3fa6d6".
export function toHex(number) {
  return '#' + (Number(number) % 0x1000000).toString(16).padStart(6, '0');
}
