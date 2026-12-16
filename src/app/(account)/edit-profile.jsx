import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import * as ImagePicker from 'expo-image-picker';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { getProfile, removePhoto, updateProfile, uploadPhoto } from '@/api/profile';
import Avatar from '@/components/ui/Avatar';
import Button from '@/components/ui/Button';
import ErrorText from '@/components/ui/ErrorText';
import Input from '@/components/ui/Input';
import Loading from '@/components/ui/Loading';
import Screen from '@/components/ui/Screen';
import { space } from '@/lib/theme';
import { numberError } from '@/lib/validate';

export default function EditProfile() {
  const profile = useQuery({ queryKey: ['profile'], queryFn: getProfile });

  return (
    <Screen title="Edit profile" back scroll>
      {profile.isPending && <Loading />}
      <ErrorText error={profile.error} />
      {profile.data && <Form profile={profile.data} />}
    </Screen>
  );
}

function Form({ profile }) {
  const router = useRouter();
  const queryClient = useQueryClient();

  const [name, setName] = useState(profile.full_name);
  const [bio, setBio] = useState(profile.bio ?? '');
  const [college, setCollege] = useState(profile.college ?? '');
  const [course, setCourse] = useState(profile.course ?? '');
  const [semester, setSemester] = useState(String(profile.semester ?? ''));
  const [minutes, setMinutes] = useState(String(profile.daily_study_target_minutes));
  const [errors, setErrors] = useState({});

  // Put the saved profile in the cache, so every screen shows it at once.
  function showProfile(saved) {
    queryClient.setQueryData(['profile'], saved);
  }

  const save = useMutation({
    mutationFn: updateProfile,
    onSuccess: (saved) => {
      showProfile(saved);
      router.back();
    },
  });
  const upload = useMutation({ mutationFn: uploadPhoto, onSuccess: showProfile });
  const remove = useMutation({ mutationFn: removePhoto, onSuccess: showProfile });
  const photoBusy = upload.isPending || remove.isPending;

  async function choosePhoto() {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.6,
    });
    if (!result.canceled) upload.mutate(result.assets[0]);
  }

  function check() {
    const found = {
      name: name.trim() ? '' : 'Enter your name.',
      semester: semester === '' ? '' : numberError(semester, 1, 12),
      minutes: numberError(minutes, 15, 720),
    };
    setErrors(found);
    if (found.name || found.semester || found.minutes) return;

    save.mutate({
      full_name: name.trim(),
      bio: bio.trim(),
      college: college.trim(),
      course: course.trim(),
      semester: semester === '' ? null : Number(semester),
      daily_study_target_minutes: Number(minutes),
    });
  }

  return (
    <>
      <View style={styles.photo}>
        <Avatar name={profile.full_name} url={profile.avatar_url} size={104} />
        <Button
          title={profile.avatar_url ? 'Change photo' : 'Add photo'}
          type="link"
          onPress={choosePhoto}
          loading={photoBusy}
        />
        {profile.avatar_url && !photoBusy && (
          <Button title="Remove photo" type="link" onPress={() => remove.mutate()} />
        )}
        <ErrorText error={upload.error ?? remove.error} />
      </View>

      <Input label="Full name" value={name} onChangeText={setName} error={errors.name} maxLength={100} />
      <Input label="Bio" value={bio} onChangeText={setBio} maxLength={160} multiline />
      <Input label="College" value={college} onChangeText={setCollege} maxLength={120} />
      <Input label="Course" value={course} onChangeText={setCourse} placeholder="BCA" maxLength={80} />
      <Input
        label="Semester"
        value={semester}
        onChangeText={setSemester}
        error={errors.semester}
        keyboardType="number-pad"
        maxLength={2}
      />
      <Input
        label="Daily study goal in minutes"
        value={minutes}
        onChangeText={setMinutes}
        error={errors.minutes}
        keyboardType="number-pad"
        maxLength={3}
      />
      <ErrorText error={save.error} />
      <Button title="Save profile" onPress={check} loading={save.isPending} disabled={photoBusy} />
    </>
  );
}

const styles = StyleSheet.create({
  photo: { alignItems: 'center', gap: space.xs },
});
