import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { Text } from 'react-native';
import { addEmail, finishEmail, linkProvider, verifyCode } from '@/api/auth';
import { fillProfile } from '@/api/profile';
import Button from '@/components/ui/Button';
import ErrorText from '@/components/ui/ErrorText';
import Input from '@/components/ui/Input';
import Screen from '@/components/ui/Screen';
import SocialButtons from '@/components/account/SocialButtons';
import { useTheme } from '@/context/settings';
import { emailError, newPasswordError } from '@/lib/validate';

// Turns a guest account into a full account. All data stays.
export default function SaveAccount() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const { text } = useTheme();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [code, setCode] = useState('');
  const [needsCode, setNeedsCode] = useState(false);
  const [errors, setErrors] = useState({});

  async function finish() {
    await fillProfile(name);
    await queryClient.invalidateQueries({ queryKey: ['profile'] });
    if (router.canGoBack()) router.back();
    else router.replace('/profile');
  }

  const social = useMutation({
    mutationFn: async (provider) => {
      if (await linkProvider(provider)) await finish();
    },
  });

  const save = useMutation({
    mutationFn: async () => {
      if (!needsCode && (await addEmail(email))) return setNeedsCode(true);
      if (needsCode) await verifyCode(email, code, 'email_change');
      await finishEmail(password);
      await finish();
    },
  });
  const busy = social.isPending || save.isPending;

  function check() {
    const found = needsCode
      ? { code: /^\d{6}$/.test(code.trim()) ? '' : 'Enter the 6-digit code.' }
      : {
          name: name.trim() ? '' : 'Enter your name.',
          email: emailError(email),
          password: newPasswordError(password),
        };
    setErrors(found);
    if (!Object.values(found).some(Boolean)) save.mutate();
  }

  if (needsCode) {
    return (
      <Screen title="Email code" back scroll>
        <Text style={text.body}>Enter the code sent to {email.trim()}. Check the spam folder too.</Text>
        <Input
          label="6-digit code"
          value={code}
          onChangeText={setCode}
          error={errors.code}
          autoComplete="one-time-code"
          keyboardType="number-pad"
          maxLength={6}
        />
        <ErrorText error={save.error} />
        <Button title="Save my account" onPress={check} loading={save.isPending} />
        <Button title="Use another email" type="link" onPress={() => setNeedsCode(false)} disabled={busy} />
      </Screen>
    );
  }

  return (
    <Screen title="Save my account" back scroll>
      <Text style={text.body}>Your subjects, notes and progress stay. Next time log in the same way.</Text>
      <SocialButtons onPress={(provider) => social.mutate(provider)} disabled={busy} />
      <ErrorText error={social.error} />

      <Text style={text.heading}>Or use an email</Text>
      <Input
        label="Full name"
        value={name}
        onChangeText={setName}
        error={errors.name}
        autoComplete="name"
        autoCapitalize="words"
        maxLength={100}
      />
      <Input
        label="Email"
        value={email}
        onChangeText={setEmail}
        error={errors.email}
        autoComplete="email"
        autoCapitalize="none"
        keyboardType="email-address"
      />
      <Input
        label="Password"
        value={password}
        onChangeText={setPassword}
        error={errors.password}
        autoComplete="new-password"
        autoCapitalize="none"
        secureTextEntry
      />
      <ErrorText error={save.error} />
      <Button title="Save my account" onPress={check} loading={save.isPending} disabled={busy} />
    </Screen>
  );
}
