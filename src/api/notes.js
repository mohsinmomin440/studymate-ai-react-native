import { titleFromFile } from '@/lib/study/notes';
import { supabase } from '@/lib/supabase';
import { callFunction, readNotePhoto } from '@/api/ai';
import { getUserId } from '@/api/auth';

const MAX_PDF_BYTES = 20 * 1024 * 1024;

// All notes, newest first, without their long text.
export async function getNotes() {
  const { data, error } = await supabase
    .from('documents')
    .select('id, title, doc_type, subject_id, updated_at')
    .in('doc_type', ['note', 'pdf'])
    .is('deleted_at', null)
    .order('updated_at', { ascending: false });
  if (error) throw error;
  return data;
}

// One note with its text, or null when it does not exist.
export async function getNote(id) {
  const { data, error } = await supabase
    .from('documents')
    .select('id, title, doc_type, subject_id, body_text, extracted_text, storage_path, updated_at')
    .eq('id', id)
    .is('deleted_at', null)
    .maybeSingle();
  if (error) throw error;
  return data;
}

// The saved AI summary, or null when there is none yet.
export async function getSummary(noteId) {
  const { data, error } = await supabase
    .from('document_summaries')
    .select('summary_text, key_points, updated_at')
    .eq('document_id', noteId)
    .maybeSingle();
  if (error) throw error;
  return data;
}

// Adds a new text note, or updates a note when it has an id. Returns the id.
export async function saveNote({ id, ...values }) {
  const table = supabase.from('documents');
  const query = id
    ? table.update(values).eq('id', id)
    : table.insert({ ...values, doc_type: 'note', owner_id: await getUserId() });
  const { data, error } = await query.select('id').single();
  if (error) throw error;

  // The parts prepared for AI questions hold the old text, so remove them.
  if (id && 'body_text' in values) {
    const { error: partsError } = await supabase
      .from('document_chunks')
      .delete()
      .eq('document_id', id);
    if (partsError) throw partsError;
  }
  return data.id;
}

// Reads a photo of a page with AI and saves its text as a note. Returns the id.
export async function addPhotoNote(photo, subjectId) {
  const { title, text } = await readNotePhoto(photo);
  return saveNote({ title, body_text: text, subject_id: subjectId });
}

// file is the PDF chosen in the document picker. Returns the id of the new note.
export async function addPdf(file, subjectId) {
  const userId = await getUserId();
  const bucket = supabase.storage.from('documents');

  const bytes = await fetch(file.uri).then((response) => response.arrayBuffer());
  if (bytes.byteLength > MAX_PDF_BYTES) throw new Error('Choose a PDF smaller than 20 MB.');

  const path = `${userId}/${Date.now()}.pdf`;
  const { error } = await bucket.upload(path, bytes, { contentType: 'application/pdf' });
  if (error) throw error;

  let noteId = null;
  try {
    const { data, error: saveError } = await supabase
      .from('documents')
      .insert({
        owner_id: userId,
        subject_id: subjectId,
        title: titleFromFile(file.name),
        doc_type: 'pdf',
        storage_path: path,
        mime_type: 'application/pdf',
        size_bytes: bytes.byteLength,
      })
      .select('id')
      .single();
    if (saveError) throw saveError;
    noteId = data.id;

    // The server reads the text, because React Native has no simple tool for it.
    await callFunction(
      'extract-pdf-text',
      { documentId: noteId },
      'This PDF could not be read. Try again or use a smaller PDF.'
    );
    return noteId;
  } catch (problem) {
    // Do not keep a PDF that the AI cannot use.
    if (noteId) await supabase.from('documents').delete().eq('id', noteId);
    await bucket.remove([path]);
    throw problem;
  }
}

// Its summary is deleted too. Flashcards made from it stay.
export async function deleteNote(note) {
  const { error } = await supabase.from('documents').delete().eq('id', note.id);
  if (error) throw error;
  if (note.storage_path) await supabase.storage.from('documents').remove([note.storage_path]);
}
