import { useMutation, useQuery } from '@tanstack/react-query';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import KeyRound from 'lucide-react-native/icons/key-round';
import LogOut from 'lucide-react-native/icons/log-out';
import Pencil from 'lucide-react-native/icons/pencil';
import ShieldCheck from 'lucide-react-native/icons/shield-check';
import { useState } from 'react';
import { Text, View } from 'react-native';
import { logOut } from '@/api/auth';
import { getProfile } from '@/api/profile';
import Avatar from '@/components/ui/Avatar';
import Button from '@/components/ui/Button';
import Card from '@/components/ui/Card';
import ErrorText from '@/components/ui/ErrorText';
import Loading from '@/components/ui/Loading';
import Screen from '@/components/ui/Screen';
import SettingSwitches from '@/components/account/SettingSwitches';
import Sheet from '@/components/ui/Sheet';
import { useSession } from '@/context/session';
import { minutesText } from '@/lib/study/dates';
import { makeStyles, useTheme } from '@/context/settings';
import { radius, space } from '@/lib/theme';

export default function Profile() {
  const { colors, text } = useTheme();
  const styles = useStyles();
  const router = useRouter();
  const { isGuest } = useSession();
  const [asking, setAsking] = useState(false);

  const profile = useQuery({ queryKey: ['profile'], queryFn: getProfile });
  const leave = useMutation({ mutationFn: logOut });

  return (
    <Screen title="Profile" tab scroll>
      {profile.isPending && <Loading />}
      {profile.error && (
        <>
          <ErrorText error={profile.error} />
          <Button title="Try again" type="plain" onPress={() => profile.refetch()} />
        </>
      )}
      {profile.data && <Details profile={profile.data} isGuest={isGuest} />}

      {isGuest && (
        <Card color={colors.highlight} style={styles.guest}>
          <Text style={text.button}>Keep your data safe</Text>
          <Text style={text.body}>A guest account is lost after logout. Save it with Google, GitHub or an email.</Text>
          <Button title="Save my account" icon={ShieldCheck} onPress={() => router.push('/save-account')} />
        </Card>
      )}

      <SettingSwitches />

      <Button
        title="Edit profile"
        type="dark"
        icon={Pencil}
        onPress={() => router.push('/edit-profile')}
        disabled={!profile.data}
      />
      {!isGuest && (
        <Button
          title="Change password"
          type="plain"
          icon={KeyRound}
          onPress={() => router.push('/change-password')}
        />
      )}
      <Button title="Log out" type="plain" icon={LogOut} onPress={() => setAsking(true)} />

      <Sheet visible={asking} title="Log out?" onClose={() => setAsking(false)}>
        <Text style={text.body}>
          {isGuest
            ? 'You are using a guest account. After you log out, you cannot open it again and its data is lost.'
            : 'Your data stays safe. Log in again any time.'}
        </Text>
        <ErrorText error={leave.error} />
        <Button title="Log out" onPress={() => leave.mutate()} loading={leave.isPending} />
        <Button title="Stay logged in" type="plain" onPress={() => setAsking(false)} />
      </Sheet>
    </Screen>
  );
}

function Details({ profile, isGuest }) {
  const { colors, text } = useTheme();
  const styles = useStyles();
  const facts = [
    ['Course', profile.course],
    ['Semester', profile.semester],
    ['Daily goal', minutesText(profile.daily_study_target_minutes)],
  ];

  return (
    <LinearGradient
      colors={colors.signalGradient}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 1 }}
      style={styles.pass}
    >
      <View style={styles.person}>
        <Avatar name={profile.full_name} url={profile.avatar_url} size={76} />
        <View style={styles.flex}>
          <Text style={[text.heading, styles.onPass]}>{profile.full_name}</Text>
          <Text style={[text.small, styles.onPass]}>{isGuest ? 'Guest account' : profile.email}</Text>
        </View>
      </View>
      {profile.bio ? <Text style={[text.body, styles.onPass]}>{profile.bio}</Text> : null}
      <View style={styles.tear} />
      <Text style={[text.bodyMedium, styles.onPass]}>{profile.college || 'College not added'}</Text>
      <View style={styles.facts}>
        {facts.map(([label, value]) => (
          <View key={label} style={styles.flex}>
            <Text style={[text.small, styles.onPass]}>{label}</Text>
            <Text style={[text.button, styles.onPass]}>{value || 'Not added'}</Text>
          </View>
        ))}
      </View>
    </LinearGradient>
  );
}

const useStyles = makeStyles(({ colors }) => ({
  flex: { flex: 1 },
  // The profile looks like a travel pass.
  pass: {
    borderRadius: radius.card,
    padding: space.side,
    gap: space.md,
    boxShadow: '0 10px 24px rgba(196, 15, 60, 0.30)',
  },
  onPass: { color: colors.onSignal },
  tear: { borderTopWidth: 2, borderStyle: 'dashed', borderColor: 'rgba(255, 255, 255, 0.5)' },
  facts: { flexDirection: 'row', gap: space.md },
  guest: { gap: space.md },
  person: { flexDirection: 'row', alignItems: 'center', gap: space.lg },
}));
