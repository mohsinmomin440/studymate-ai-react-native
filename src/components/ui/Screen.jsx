import { KeyboardAvoidingView, ScrollView, View } from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Header from '@/components/ui/Header';
import { makeStyles } from '@/context/settings';
import { space, tabBarSpace } from '@/lib/theme';

// A screen with a header on top. title, note, color and back go to the header.
// action: icon button on the right.
// scroll: content scrolls and moves above the keyboard.
// tab: this is a tab screen, so keep room for the floating tab bar.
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
  const styles = useStyles();
  const insets = useSafeAreaInsets();
  const bottom = insets.bottom + (tab ? tabBarSpace : space.xl);

  return (
    <KeyboardAvoidingView behavior="padding" style={styles.screen}>
      <Header title={title} note={note} color={color} back={back} actions={action ? [action] : []} />
      {scroll ? (
        <ScrollView
          contentContainerStyle={styles.scroll}
          keyboardShouldPersistTaps="handled"
        >
          <Animated.View
            entering={FadeInDown.duration(350)}
            style={[styles.content, { paddingBottom: bottom }]}
          >
            {children}
          </Animated.View>
        </ScrollView>
      ) : (
        <View style={styles.screen}>{children}</View>
      )}
    </KeyboardAvoidingView>
  );
}

const useStyles = makeStyles(({ colors }) => ({
  screen: { flex: 1, backgroundColor: colors.page },
  scroll: { flexGrow: 1 },
  content: { flexGrow: 1, paddingHorizontal: space.side, paddingTop: space.side, gap: space.lg },
}));
