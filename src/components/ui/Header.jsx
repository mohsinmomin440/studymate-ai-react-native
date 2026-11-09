import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import ArrowLeft from 'lucide-react-native/icons/arrow-left';
import { useEffect } from 'react';
import { Text, View } from 'react-native';
import Animated, { Easing, useAnimatedProps, useSharedValue, withDelay, withTiming } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Circle, Path } from 'react-native-svg';
import BoardButton from '@/components/ui/BoardButton';
import { makeStyles, useTheme } from '@/context/settings';
import { darker, isLightColor } from '@/lib/study/metro';
import { radius, space } from '@/lib/theme';

const AnimatedPath = Animated.createAnimatedComponent(Path);
const LINE = 214; // length of the metro line

// The top of a screen: a gradient with a metro line running through it.
// color: a line color instead of the night board. note: small text under the title.
// actions: icon buttons on the right, a list of { icon, label, onPress, disabled }.
export default function Header({ title, note, color, back = false, actions = [] }) {
  const { colors, text } = useTheme();
  const styles = useStyles();
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const light = !!color && isLightColor(color);
  const onHeader = light ? colors.onWhite : colors.white;

  // The metro line is drawn from left to right when the screen opens.
  const drawn = useSharedValue(0);
  useEffect(() => {
    drawn.value = withDelay(150, withTiming(1, { duration: 900, easing: Easing.out(Easing.cubic) }));
  }, [drawn]);
  const draw = useAnimatedProps(() => ({ strokeDashoffset: LINE * (1 - drawn.value) }));

  function goBack() {
    if (router.canGoBack()) router.back();
    else router.replace('/');
  }

  return (
    <View style={styles.box}>
      {/* Always dark behind the clock and battery, so the white icons can be seen. */}
      <View style={[styles.statusBar, { height: insets.top }]} />
      <LinearGradient
        colors={color ? [color, darker(color, light ? 0.12 : 0.4)] : colors.boardGradient}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={styles.top}
      >
        <Svg style={styles.line} width={190} height={92} viewBox="0 0 190 92">
          <AnimatedPath
            animatedProps={draw}
            d="M0 78H62L118 22H190"
            fill="none"
            stroke={onHeader}
            strokeOpacity="0.14"
            strokeWidth="12"
            strokeDasharray={[LINE, LINE]}
          />
          <Circle cx="62" cy="78" r="9" fill={onHeader} fillOpacity="0.12" />
          <Circle cx="118" cy="22" r="9" fill={onHeader} fillOpacity="0.12" />
        </Svg>
        {back && <BoardButton icon={ArrowLeft} label="Go back" onPress={goBack} light={!!color} />}
        <View style={styles.words}>
          <Text style={[text.title, { color: onHeader }]} accessibilityRole="header">
            {title}
          </Text>
          {note ? <Text style={[text.bodyMedium, { color: onHeader }]}>{note}</Text> : null}
        </View>
        {actions.map((action) => (
          <BoardButton key={action.label} {...action} light={!!color} />
        ))}
      </LinearGradient>
    </View>
  );
}

const useStyles = makeStyles(({ colors }) => ({
  box: { backgroundColor: colors.page },
  statusBar: { backgroundColor: colors.board },
  top: {
    minHeight: 92,
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.md,
    paddingHorizontal: space.side,
    paddingVertical: space.lg,
    borderBottomLeftRadius: radius.header,
    borderBottomRightRadius: radius.header,
    overflow: 'hidden',
  },
  line: { position: 'absolute', right: 0, bottom: 0 },
  words: { flex: 1 },
}));
