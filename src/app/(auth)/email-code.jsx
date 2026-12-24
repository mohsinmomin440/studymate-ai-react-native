import { useMutation } from '@tanstack/react-query';
import { useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Text } from 'react-native';
import { sendCode, verifyCode } from '@/api/auth';
import Button from '@/components/ui/Button';
import ErrorText from '@/components/ui/ErrorText';
import Input from '@/components/ui/Input';
import Screen from '@/components/ui/Screen';
import { useSession } from '@/context/session';
import { useTheme } from '@/context/settings';
import { emailError } from '@/lib/validate';

// Log in with a 6-digit code from an email. The reason is one of:
//   login   - no password needed
//   forgot  - the app asks for a new password after the code
//   confirm - a new account, its code was already sent
export default function EmailCode() {
  const { text } = useTheme();
  const { reason, email: startEmail } = useLocalSearchParams();
  const { setResetting } = useSession();

  const [email, setEmail] = useState(startEmail ?? '');
  const [code, setCode] = useState('');
  const [sent, setSent] = useState(reason === 'confirm');
  const [formError, setFormError] = useState('');

  const send = useMutation({
    mutationFn: () => sendCode(email, reason === 'login'),
    onSuccess: () => setSent(true),
  });

  const verify = useMutation({
    mutationFn: () => {
      setResetting(reason === 'forgot');
      return verifyCode(email, code);
    },
    onError: () => setResetting(false),
  });

  function checkEmail() {
    const error = emailError(email);
    setFormError(error);
    if (!error) send.mutate();
  }

  function checkCode() {
    const error = /^\d{6}$/.test(code.trim()) ? '' : 'Enter the 6-digit code.';
    setFormError(error);
    if (!error) verify.mutate();
  }

  function changeEmail() {
    setSent(false);
    setCode('');
    setFormError('');
    send.reset();
    verify.reset();
  }

  return (
    <Screen title={reason === 'forgot' ? 'Forgot password' : 'Email code'} back scroll>
      {!sent ? (
        <>
          <Text style={text.body}>We will email you a 6-digit code. No password needed.</Text>
          <Input
            label="Email"
            value={email}
            onChangeText={setEmail}
            error={formError}
            autoComplete="email"
            autoCapitalize="none"
            keyboardType="email-address"
            onSubmitEditing={checkEmail}
          />
          <ErrorText error={send.error} />
          <Button title="Send code" onPress={checkEmail} loading={send.isPending} />
        </>
      ) : (
        <>
          <Text style={text.body}>
            Enter the code sent to {email.trim()}. Check the spam folder too.
          </Text>
          <Input
            label="6-digit code"
            value={code}
            onChangeText={setCode}
            error={formError}
            autoComplete="one-time-code"
            keyboardType="number-pad"
            maxLength={6}
            onSubmitEditing={checkCode}
          />
          <ErrorText error={verify.error ?? send.error} />
          <Button title="Continue" onPress={checkCode} loading={verify.isPending} />
          <Button
            title="Send a new code"
            type="link"
            onPress={checkEmail}
            loading={send.isPending}
          />
          <Button title="Use another email" type="link" onPress={changeEmail} />
        </>
      )}
    </Screen>
  );
}
