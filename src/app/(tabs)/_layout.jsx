import { Tabs } from 'expo-router';
import BookOpen from 'lucide-react-native/icons/book-open';
import House from 'lucide-react-native/icons/house';
import ListChecks from 'lucide-react-native/icons/list-checks';
import Sparkles from 'lucide-react-native/icons/sparkles';
import UserRound from 'lucide-react-native/icons/user-round';
import TabBar from '@/components/ui/TabBar';

const TABS = [
  { name: 'home', title: 'Home', icon: House },
  { name: 'subjects', title: 'Subjects', icon: BookOpen },
  { name: 'guide', title: 'Guide', icon: Sparkles },
  { name: 'tasks', title: 'Tasks', icon: ListChecks },
  { name: 'profile', title: 'Profile', icon: UserRound },
];

export default function TabsLayout() {
  return (
    <Tabs screenOptions={{ headerShown: false }} tabBar={(props) => <TabBar tabs={TABS} {...props} />}>
      {TABS.map((tab) => (
        <Tabs.Screen key={tab.name} name={tab.name} options={{ title: tab.title }} />
      ))}
    </Tabs>
  );
}
