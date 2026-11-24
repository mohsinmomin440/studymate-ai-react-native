import { useMutation } from '@tanstack/react-query';
import { hasScreenLock, unlock } from '@/lib/lock';
import { useSettings } from '@/context/settings';
import Card from '@/components/ui/Card';
import ErrorText from '@/components/ui/ErrorText';
import SwitchRow from '@/components/ui/SwitchRow';

// Dark mode and fingerprint lock, shown in Profile.
export default function SettingSwitches() {
  const { dark, lock, change } = useSettings();

  const changeLock = useMutation({
    mutationFn: async (on) => {
      if (on && !(await hasScreenLock())) {
        throw new Error('First set a fingerprint or PIN in your phone settings.');
      }
      if (await unlock(on ? 'Turn on the lock' : 'Turn off the lock')) change({ lock: on });
    },
  });

  return (
    <Card>
      <SwitchRow title="Dark mode" value={dark} onChange={(on) => change({ dark: on })} />
      <SwitchRow
        title="Fingerprint lock"
        note="Asks for your fingerprint or phone PIN when you open the app"
        value={lock}
        onChange={(on) => changeLock.mutate(on)}
        disabled={changeLock.isPending}
      />
      <ErrorText error={changeLock.error} />
    </Card>
  );
}
