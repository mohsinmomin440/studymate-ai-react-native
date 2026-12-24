import { Pressable, Text, View } from 'react-native';
import { makeStyles, useTheme } from '@/context/settings';
import { useKeyboardOpen } from '@/lib/useKeyboardOpen';
import { fonts, radius, space, tabBarHeight } from '@/lib/theme';

// The floating bar at the bottom. The open tab is red and shows its name.
// tabs is a list of { name, title, icon }. The other props come from Expo Router.
export default function TabBar({ tabs, state, insets, navigateToTab }) {
  const { colors } = useTheme();
  const styles = useStyles();
  const keyboardOpen = useKeyboardOpen();
  if (keyboardOpen) return null;

  return (
    <View style={[styles.bar, { bottom: insets.bottom + space.md }]} accessibilityRole="tablist">
      {state.routes.map((route, index) => {
        const { title, icon: Icon } = tabs.find((tab) => tab.name === route.name);
        const open = state.index === index;
        return (
          <Pressable
            key={route.key}
            onPress={() => navigateToTab(route.key)}
            style={[styles.tab, open && styles.open]}
            accessibilityRole="tab"
            accessibilityLabel={title}
            aria-selected={open}
          >
            <Icon size={23} color={open ? colors.onSignal : colors.muted} />
            {open && (
              <Text style={styles.title} numberOfLines={1} maxFontSizeMultiplier={1.2}>
                {title}
              </Text>
            )}
          </Pressable>
        );
      })}
    </View>
  );
}

const useStyles = makeStyles(({ colors }) => ({
  bar: {
    position: 'absolute',
    alignSelf: 'center',
    left: space.side,
    right: space.side,
    height: tabBarHeight,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: space.sm,
    borderRadius: radius.tab,
    borderWidth: 1,
    borderColor: colors.tabBorder,
    backgroundColor: colors.tabBar,
    boxShadow: '0 8px 24px rgba(17, 21, 28, 0.28)',
  },
  tab: {
    minWidth: 48,
    height: 46,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: space.sm,
    borderRadius: 15,
  },
  open: { backgroundColor: colors.signal, paddingHorizontal: space.lg },
  title: { fontFamily: fonts.bold, fontSize: 15, lineHeight: 21, color: colors.onSignal },
}));
