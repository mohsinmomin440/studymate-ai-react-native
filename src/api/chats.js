import { supabase } from '@/lib/supabase';

// Old chats with the guide, newest first. New chats and messages are saved by the server.
export async function getChats() {
  const { data, error } = await supabase
    .from('ai_conversations')
    .select('id, title, updated_at')
    .order('updated_at', { ascending: false })
    .limit(50);
  if (error) throw error;
  return data;
}

export async function getMessages(chatId) {
  const { data, error } = await supabase
    .from('ai_messages')
    .select('id, sender, content, follow_ups')
    .eq('conversation_id', chatId)
    .order('created_at');
  if (error) throw error;
  return data;
}

// Its messages are deleted too.
export async function deleteChat(id) {
  const { error } = await supabase.from('ai_conversations').delete().eq('id', id);
  if (error) throw error;
}
