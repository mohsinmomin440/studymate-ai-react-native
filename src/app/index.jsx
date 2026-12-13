import { Redirect } from 'expo-router';
import { useSession } from '@/context/session';

// The first screen. It only decides where the student should go.
export default function Index() {
  const { session } = useSession();
  return <Redirect href={session ? '/home' : '/login'} />;
}
