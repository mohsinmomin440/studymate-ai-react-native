import { useRouter } from 'expo-router';
import ArrowLeft from 'lucide-react-native/icons/arrow-left';
import { KeyboardAvoidingView, ScrollView, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import BoardButton from '@/components/ui/BoardButton';
import { makeStyles, useTheme } from '@/context/settings';
import { isLightColor } from '@/lib/study/metro';
import { space, tabBarSpace } from '@/lib/theme';

// A screen with a black station board on top.
// back: show a back button. action: icon button on the right.
// scroll: content scrolls and moves above the keyboard.
// tab: this is a tab screen, so keep room for the floating tab bar.
// color: a line color for the header instead of black. note: small text under the title.
export default function Screen({
  title,
  note,
  color,
  back = false,
  action,
  scroll = false,
  tab = false,
  children,
}) {
  const { colors, text } = useTheme();
  const styles = useStyles();
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const onHeader = color && isLightColor(color) ? colors.onWhite : colors.white;
  const bottom = insets.bottom + (tab ? tabBarSpace : space.xl);

  function goBack() {
    if (router.canGoBack()) router.back();
    else router.replace('/');
  }

  return (
    <KeyboardAvoidingView behavior="padding" style={styles.screen}>
      {/* Always black behind the clock and battery, so the white icons can be seen. */}
      <View style={[styles.statusBar, { height: insets.top }]} />
      <View style={[styles.top, color && { backgroundColor: color }]}>
        {back && <BoardButton icon={ArrowLeft} label="Go back" onPress={goBack} light={!!color} />}
        <View style={styles.words}>
          <Text style={[text.title, { color: onHeader }]} accessibilityRole="header">
            {title}
          </Text>
          {note ? <Text style={[text.bodyMedium, { color: onHeader }]}>{note}</Text> : null}
        </View>
        {action && (
          <BoardButton icon={action.icon} label={action.label} onPress={action.onPress} light={!!color} />
        )}
      </View>
      {!color && <View style={styles.stripe} />}
      {scroll ? (
        <ScrollView
          contentContainerStyle={[styles.content, { paddingBottom: bottom }]}
          keyboardShouldPersistTaps="handled"
        >
          {children}
        </ScrollView>
      ) : (
        children
      )}
    </KeyboardAvoidingView>
  );
}

const useStyles = makeStyles(({ colors }) => ({
  screen: { flex: 1, backgroundColor: colors.sheet },
  statusBar: { backgroundColor: colors.board },
  top: {
    minHeight: 76,
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.md,
    paddingHorizontal: space.side,
    paddingVertical: space.md,
    backgroundColor: colors.board,
  },
  words: { flex: 1 },
  stripe: { height: 6, backgroundColor: colors.signal },
  content: { flexGrow: 1, paddingHorizontal: space.side, paddingTop: space.side, gap: space.lg },
}));
