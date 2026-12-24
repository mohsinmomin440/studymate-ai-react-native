import { supabase } from '@/lib/supabase';
import { getUserId } from '@/api/auth';

const MAX_PHOTO_BYTES = 5 * 1024 * 1024;
const ONE_YEAR = 60 * 60 * 24 * 365; // in seconds

export async function getProfile() {
  const id = await getUserId();
  const { data, error } = await supabase.from('profiles').select('*').eq('id', id).single();
  if (error) throw error;
  return data;
}

export async function updateProfile(values) {
  const id = await getUserId();
  const { data, error } = await supabase
    .from('profiles')
    .update(values)
    .eq('id', id)
    .select()
    .single();
  if (error) throw error;
  return data;
}

// A guest is called "Guest" and has no email. Called after the guest account is saved.
export async function fillProfile(name) {
  const { data, error } = await supabase.auth.getUser();
  if (error) throw error;
  const { email, user_metadata: info } = data.user;
  const newName = name?.trim() || info.name || info.full_name;
  const { full_name: oldName } = await getProfile();
  await updateProfile({ email, full_name: oldName === 'Guest' && newName ? newName : oldName });
}

// photo is the image chosen in the image picker.
export async function uploadPhoto(photo) {
  const id = await getUserId();
  const bucket = supabase.storage.from('avatars');

  const file = await fetch(photo.uri).then((response) => response.arrayBuffer());
  if (file.byteLength > MAX_PHOTO_BYTES) throw new Error('Choose a photo smaller than 5 MB.');

  const oldPhotos = await listPhotos(id);
  const type = photo.mimeType ?? 'image/jpeg';
  const path = `${id}/avatar_${Date.now()}.${type.split('/')[1]}`;

  const { error } = await bucket.upload(path, file, { contentType: type });
  if (error) throw error;

  // The bucket is private, so the profile stores a signed link.
  const { data, error: linkError } = await bucket.createSignedUrl(path, ONE_YEAR);
  if (linkError) throw linkError;

  const profile = await updateProfile({ avatar_url: data.signedUrl });
  if (oldPhotos.length > 0) await bucket.remove(oldPhotos);
  return profile;
}

export async function removePhoto() {
  const id = await getUserId();
  const oldPhotos = await listPhotos(id);
  const profile = await updateProfile({ avatar_url: null });
  if (oldPhotos.length > 0) await supabase.storage.from('avatars').remove(oldPhotos);
  return profile;
}

async function listPhotos(id) {
  const { data, error } = await supabase.storage.from('avatars').list(id);
  if (error) throw error;
  return data.map((file) => `${id}/${file.name}`);
}
