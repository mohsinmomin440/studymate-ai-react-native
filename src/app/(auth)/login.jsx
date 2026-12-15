import { useMutation } from '@tanstack/react-query';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import LockKeyhole from 'lucide-react-native/icons/lock-keyhole';
import Mail from 'lucide-react-native/icons/mail';
import UserRound from 'lucide-react-native/icons/user-round';
import { useState } from 'react';
import { KeyboardAvoidingView, ScrollView, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { logIn, logInAsGuest, logInWith, signUp } from '@/api/auth';
import Appear from '@/components/ui/Appear';
import Button from '@/components/ui/Button';
import ErrorText from '@/components/ui/ErrorText';
import Input from '@/components/ui/Input';
import Switcher from '@/components/ui/Switcher';
import SocialButtons from '@/components/account/SocialButtons';
import StudyHero from '@/components/account/StudyHero';
import { makeStyles, useTheme } from '@/context/settings';
import { radius, space } from '@/lib/theme';
import { emailError, newPasswordError } from '@/lib/validate';

const FORMS = [
  { value: false, title: 'Log in' },
  { value: true, title: 'Create account' },
];

// Log in and create account. After a login, app/_layout.jsx opens Home by itself.
export default function Login() {
  const { colors, text } = useTheme();
  const styles = useStyles();
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const [isNew, setIsNew] = useState(false);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errors, setErrors] = useState({});

  const submit = useMutation({
    mutationFn: async () => {
      if (!isNew) return logIn(email, password);
      const needsCode = await signUp(name, email, password);
      if (needsCode) openCode('confirm');
    },
  });
  const guest = useMutation({ mutationFn: logInAsGuest });
  const social = useMutation({ mutationFn: logInWith });
  const busy = submit.isPending || guest.isPending || social.isPending;

  function openCode(reason) {
    router.push({ pathname: '/email-code', params: { reason, email: email.trim() } });
  }

  function check() {
    const found = {
      name: isNew && !name.trim() ? 'Enter your name.' : '',
      email: emailError(email),
      password: isNew ? newPasswordError(password) : password ? '' : 'Enter your password.',
    };
    setErrors(found);
    if (!found.name && !found.email && !found.password) submit.mutate();
  }

  function switchForm(value) {
    setIsNew(value);
    setErrors({});
    submit.reset();
  }

  return (
    <KeyboardAvoidingView behavior="padding" style={styles.screen}>
      <ScrollView keyboardShouldPersistTaps="handled" bounces={false}>
        <LinearGradient colors={colors.skyGradient} style={[styles.top, { paddingTop: insets.top + space.lg }]}>
          <StudyHero />
        </LinearGradient>
        <Appear style={[styles.form, { paddingBottom: insets.bottom + space.xl }]}>
          <Switcher options={FORMS} value={isNew} onChange={switchForm} disabled={busy} />

          {isNew && (
            <Input
              label="Full name"
              icon={UserRound}
              value={name}
              onChangeText={setName}
              error={errors.name}
              autoComplete="name"
              autoCapitalize="words"
              maxLength={100}
            />
          )}
          <Input
            label="Email"
            icon={Mail}
            placeholder="you@example.com"
            value={email}
            onChangeText={setEmail}
            error={errors.email}
            autoComplete="email"
            autoCapitalize="none"
            keyboardType="email-address"
          />
          <Input
            label="Password"
            icon={LockKeyhole}
            value={password}
            onChangeText={setPassword}
            error={errors.password}
            autoComplete={isNew ? 'new-password' : 'current-password'}
            autoCapitalize="none"
            secureTextEntry
            onSubmitEditing={check}
          />
          <ErrorText error={submit.error ?? guest.error ?? social.error} />

          <Button
            title={isNew ? 'Create account' : 'Log in'}
            onPress={check}
            loading={submit.isPending}
            disabled={busy}
          />
          {!isNew && (
            <View style={styles.links}>
              <Button title="Forgot password?" type="link" onPress={() => openCode('forgot')} />
              <Button title="Use an email code" type="link" onPress={() => openCode('login')} />
            </View>
          )}

          <View style={styles.or}>
            <View style={styles.line} />
            <Text style={text.small}>or continue with</Text>
            <View style={styles.line} />
          </View>
          <SocialButtons onPress={(provider) => social.mutate(provider)} disabled={busy} />

          <Button
            title="Continue as guest"
            type="link"
            onPress={() => guest.mutate()}
            loading={guest.isPending}
            disabled={busy}
          />
        </Appear>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const useStyles = makeStyles(({ colors }) => ({
  screen: { flex: 1, backgroundColor: colors.page },
  top: { paddingBottom: radius.sheet },
  form: {
    marginTop: -radius.sheet,
    borderTopLeftRadius: radius.sheet,
    borderTopRightRadius: radius.sheet,
    backgroundColor: colors.page,
    padding: space.side,
    paddingTop: space.xl,
    gap: space.lg,
  },
  links: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', marginVertical: -space.sm },
  or: { flexDirection: 'row', alignItems: 'center', gap: space.md },
  line: { flex: 1, height: 1, backgroundColor: colors.border },
}));
