import { useQuery } from '@tanstack/react-query';
import MessageCircle from 'lucide-react-native/icons/message-circle';
import { Text } from 'react-native';
import { deleteChat, getChats } from '@/api/chats';
import { useSave } from '@/lib/queries';
import { dateText } from '@/lib/study/dates';
import { useTheme } from '@/context/settings';
import DeleteButton from '@/components/ui/DeleteButton';
import ErrorText from '@/components/ui/ErrorText';
import LinkRow from '@/components/ui/LinkRow';
import QueryState from '@/components/ui/QueryState';
import Sheet from '@/components/ui/Sheet';

// Old chats with the guide. The open chat can be deleted here.
export default function ChatsSheet({ openId, onOpen, onClose }) {
  const { text } = useTheme();
  const chats = useQuery({ queryKey: ['chats'], queryFn: getChats });
  const remove = useSave(deleteChat, ['chats'], () => onOpen(null));

  return (
    <Sheet title="Old chats" onClose={onClose}>
      <QueryState query={chats}>
        {chats.data?.length === 0 && <Text style={text.body}>No chats yet.</Text>}
        {chats.data?.map((chat) => (
          <LinkRow
            key={chat.id}
            icon={MessageCircle}
            title={chat.title}
            note={chat.id === openId ? 'Open now' : dateText(chat.updated_at)}
            onPress={() => onOpen(chat.id)}
          />
        ))}
      </QueryState>
      <ErrorText error={remove.error} />
      {openId && (
        <DeleteButton
          title="Delete the open chat"
          question="Delete the open chat and all its messages?"
          onDelete={() => remove.mutate(openId)}
          loading={remove.isPending}
        />
      )}
    </Sheet>
  );
}
