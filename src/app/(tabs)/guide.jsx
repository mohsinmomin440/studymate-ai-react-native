import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { LinearGradient } from 'expo-linear-gradient';
import ArrowUp from 'lucide-react-native/icons/arrow-up';
import History from 'lucide-react-native/icons/history';
import Plus from 'lucide-react-native/icons/plus';
import { useRef, useState } from 'react';
import {
  KeyboardAvoidingView,
  Pressable,
  ScrollView,
  StyleSheet,
  TextInput,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { askGuide } from '@/api/ai';
import { getMessages } from '@/api/chats';
import ChatMessages from '@/components/guide/ChatMessages';
import ChatsSheet from '@/components/guide/ChatsSheet';
import Header from '@/components/ui/Header';
import { makeStyles, useTheme } from '@/context/settings';
import { useKeyboardOpen } from '@/lib/useKeyboardOpen';
import { radius, shadow, space, tabBarSpace } from '@/lib/theme';

export default function Guide() {
  const { colors, text } = useTheme();
  const styles = useStyles();
  const insets = useSafeAreaInsets();
  const queryClient = useQueryClient();
  const scroll = useRef(null);
  // The floating tab bar is hidden while the keyboard is open.
  const keyboardOpen = useKeyboardOpen();
  const bottom = keyboardOpen ? space.sm : insets.bottom + tabBarSpace - space.xs;

  const [chatId, setChatId] = useState(null); // null: a new chat
  const [draft, setDraft] = useState('');
  const [showingChats, setShowingChats] = useState(false);

  const messages = useQuery({
    queryKey: ['messages', chatId],
    queryFn: () => getMessages(chatId),
    enabled: !!chatId,
  });

  const ask = useMutation({
    mutationFn: askGuide,
    onSuccess: ({ conversationId, reply, followUps }, { message }) => {
      // The server saved both messages. Show them without loading the chat again.
      queryClient.setQueryData(['messages', conversationId], (old = []) => [
        ...old,
        { id: `question ${old.length}`, sender: 'user', content: message, follow_ups: [] },
        { id: `answer ${old.length}`, sender: 'assistant', content: reply, follow_ups: followUps },
      ]);
      queryClient.invalidateQueries({ queryKey: ['chats'] });
      setChatId(conversationId);
    },
    // Give the question back, so the student does not have to write it again.
    onError: (_error, { message }) => setDraft((words) => words || message),
  });

  function send(words) {
    const message = words.trim();
    if (!message || ask.isPending || (chatId && !messages.data)) return;
    setDraft('');
    ask.mutate({ conversationId: chatId, message });
  }

  function openChat(id) {
    ask.reset();
    setChatId(id);
    setShowingChats(false);
  }

  // Go to the newest message. An empty chat stays at the top.
  function scrollDown() {
    if (chatId || ask.isPending) scroll.current?.scrollToEnd();
  }

  const canSend = draft.trim() !== '' && !ask.isPending;

  return (
    <KeyboardAvoidingView behavior="padding" style={styles.screen}>
      <Header
        title="Your guide"
        note="Ask any study doubt"
        actions={[
          { icon: History, label: 'Old chats', onPress: () => setShowingChats(true), disabled: ask.isPending },
          { icon: Plus, label: 'New chat', onPress: () => openChat(null), disabled: ask.isPending },
        ]}
      />
      <View style={styles.flex}>
        <ScrollView
          ref={scroll}
          contentContainerStyle={styles.messages}
          keyboardShouldPersistTaps="handled"
          onContentSizeChange={scrollDown}
        >
          <ChatMessages chatId={chatId} messages={messages} ask={ask} onSend={send} />
        </ScrollView>

        <View style={[styles.inputRow, { marginBottom: bottom }]}>
          <TextInput
            value={draft}
            onChangeText={setDraft}
            placeholder="Ask your guide"
            placeholderTextColor={colors.muted}
            accessibilityLabel="Ask your guide"
            style={[text.body, styles.input]}
            maxLength={2000}
            multiline
          />
          <Pressable
            onPress={() => send(draft)}
            disabled={!canSend}
            style={[styles.send, !canSend && styles.faded]}
            accessibilityRole="button"
            accessibilityLabel="Send"
            aria-disabled={!canSend}
          >
            <LinearGradient
              colors={colors.signalGradient}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={StyleSheet.absoluteFill}
            />
            {/* The View keeps the icon above the gradient in a browser. */}
            <View>
              <ArrowUp size={22} color={colors.onSignal} />
            </View>
          </Pressable>
        </View>
      </View>

      {showingChats && (
        <ChatsSheet openId={chatId} onOpen={openChat} onClose={() => setShowingChats(false)} />
      )}
    </KeyboardAvoidingView>
  );
}

const useStyles = makeStyles(({ colors }) => ({
  screen: { flex: 1, backgroundColor: colors.page },
  flex: { flex: 1 },
  messages: { flexGrow: 1, padding: space.side, gap: space.lg },
  inputRow: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    marginHorizontal: space.side,
    borderRadius: radius.button + 6,
    backgroundColor: colors.card,
    boxShadow: shadow,
    padding: 6,
  },
  input: { flex: 1, maxHeight: 120, minHeight: 48, paddingHorizontal: space.lg, paddingVertical: 12 },
  send: {
    width: 48,
    height: 48,
    borderRadius: radius.button,
    overflow: 'hidden',
    alignItems: 'center',
    justifyContent: 'center',
  },
  faded: { opacity: 0.5 },
}));
