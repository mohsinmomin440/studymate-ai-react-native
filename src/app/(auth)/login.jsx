import { useMutation } from '@tanstack/react-query';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { KeyboardAvoidingView, ScrollView, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { logIn, logInAsGuest, logInWith, signUp } from '@/api/auth';
import Button from '@/components/ui/Button';
import ErrorText from '@/components/ui/ErrorText';
import Input from '@/components/ui/Input';
import CityRide from '@/components/metro/CityRide';
import SocialButtons from '@/components/account/SocialButtons';
import { makeStyles, useTheme } from '@/context/settings';
import { radius, space } from '@/lib/theme';
import { emailError, newPasswordError } from '@/lib/validate';

// Lamps of the train ride on this screen. They only show the idea of the app.
const SAMPLE_CHAPTERS = [1, 2, 3, 4, 5, 6, 7].map((id) => ({ id, is_completed: id < 4 }));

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

  function switchForm() {
    setIsNew(!isNew);
    setErrors({});
    submit.reset();
  }

  return (
    <KeyboardAvoidingView behavior="padding" style={styles.screen}>
      <ScrollView keyboardShouldPersistTaps="handled" bounces={false}>
        <LinearGradient colors={colors.skyGradient} style={{ paddingTop: insets.top + space.xl }}>
          <Text style={[text.bodyMedium, styles.top]}>StudyMate AI</Text>
          <Text style={[text.title, styles.top, styles.title]} accessibilityRole="header">
            {isNew ? 'Create your account' : 'Next stop: your exam'}
          </Text>
          <CityRide chapters={SAMPLE_CHAPTERS} color={colors.signal} />
        </LinearGradient>
        <View style={[styles.form, { paddingBottom: insets.bottom + space.xl }]}>
          {isNew && (
            <Input
              label="Full name"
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
          <Button
            title={isNew ? 'I already have an account' : 'Create a new account'}
            type="plain"
            onPress={switchForm}
            disabled={busy}
          />

          <SocialButtons onPress={(provider) => social.mutate(provider)} disabled={busy} />

          <View style={styles.links}>
            {!isNew && (
              <>
                <Button title="Forgot password?" type="link" onPress={() => openCode('forgot')} />
                <Button title="Log in with an email code" type="link" onPress={() => openCode('login')} />
              </>
            )}
            <Button
              title="Continue as guest"
              type="link"
              onPress={() => guest.mutate()}
              loading={guest.isPending}
              disabled={busy}
            />
          </View>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const useStyles = makeStyles(({ colors }) => ({
  screen: { flex: 1, backgroundColor: colors.page },
  top: { paddingHorizontal: space.side, color: colors.white },
  title: { fontSize: 34, lineHeight: 41 },
  form: {
    marginTop: -radius.sheet,
    borderTopLeftRadius: radius.sheet,
    borderTopRightRadius: radius.sheet,
    backgroundColor: colors.page,
    padding: space.side,
    paddingTop: space.xl,
    gap: space.lg,
  },
  links: { gap: space.xs },
}));
