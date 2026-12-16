import { useMutation } from '@tanstack/react-query';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { changePassword } from '@/api/auth';
import Button from '@/components/ui/Button';
import ErrorText from '@/components/ui/ErrorText';
import Input from '@/components/ui/Input';
import Screen from '@/components/ui/Screen';
import { useSession } from '@/context/session';
import { newPasswordError } from '@/lib/validate';

// Opened from Profile, and after "Forgot password".
export default function ChangePassword() {
  const router = useRouter();
  const { resetting, setResetting } = useSession();
  const [password, setPassword] = useState('');
  const [repeat, setRepeat] = useState('');
  const [errors, setErrors] = useState({});

  const save = useMutation({
    mutationFn: () => changePassword(password),
    onSuccess: close,
  });

  function close() {
    setResetting(false);
    if (router.canGoBack() && !resetting) router.back();
    else router.replace('/home');
  }

  function check() {
    const found = {
      password: newPasswordError(password),
      repeat: password === repeat ? '' : 'Both passwords must be the same.',
    };
    setErrors(found);
    if (!found.password && !found.repeat) save.mutate();
  }

  return (
    <Screen title="New password" back={!resetting} scroll>
      <Input
        label="New password"
        value={password}
        onChangeText={setPassword}
        error={errors.password}
        autoComplete="new-password"
        autoCapitalize="none"
        secureTextEntry
      />
      <Input
        label="Repeat new password"
        value={repeat}
        onChangeText={setRepeat}
        error={errors.repeat}
        autoComplete="new-password"
        autoCapitalize="none"
        secureTextEntry
        onSubmitEditing={check}
      />
      <ErrorText error={save.error} />
      <Button title="Save password" onPress={check} loading={save.isPending} />
      {resetting && <Button title="Skip for now" type="link" onPress={close} />}
    </Screen>
  );
}
