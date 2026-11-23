import { LinearGradient } from 'expo-linear-gradient';
import CalendarDays from 'lucide-react-native/icons/calendar-days';
import FileText from 'lucide-react-native/icons/file-text';
import Layers from 'lucide-react-native/icons/layers';
import MessageCircle from 'lucide-react-native/icons/message-circle';
import Sparkles from 'lucide-react-native/icons/sparkles';
import { useEffect, useState } from 'react';
import { StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import Animated, {
  Easing,
  FadeIn,
  FadeInDown,
  FadeOutUp,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withRepeat,
  withTiming,
  ZoomIn,
} from 'react-native-reanimated';
import Svg, { Circle, Defs, LinearGradient as SvgGradient, Path, Stop } from 'react-native-svg';
import { makeStyles, useTheme } from '@/context/settings';
import { useStarted } from '@/context/start';
import { fonts, space } from '@/lib/theme';

// The picture is drawn on 390 x 250 and made bigger or smaller for the phone.
const WIDTH = 390;
const HEIGHT = 250;
const ORB = { x: 195, y: 92, size: 84 }; // the AI, x and y are its middle
const RING = 134;
const CHANGE = 2800; // ms until the next feature

// What the AI does. left and top are the place of its card.
const FEATURES = [
  { title: 'Summary', icon: FileText, left: 14, top: 24, words: 'Turn long notes into short summaries' },
  { title: 'Flashcards', icon: Layers, left: 262, top: 40, words: 'Remember more with AI flashcards' },
  { title: 'Planner', icon: CalendarDays, left: 258, top: 128, words: 'Get a study plan for every exam' },
  { title: 'Guide', icon: MessageCircle, left: 18, top: 116, words: 'Ask any study doubt, any time' },
];
const PAPERS = [0, 0.33, 0.66]; // three small notes, each starts a little later
const STARS = [[30, 100, 1.4], [128, 14, 1.2], [250, 10, 1.6], [372, 22, 1.2], [140, 170, 1.2], [256, 176, 1.4], [40, 214, 1.4], [356, 206, 1.6]];

// The top of the login screen. Notes fly from an open book into the AI, and the cards around it
// show what comes out. One feature after another gets the blue color and its own line of text.
export default function StudyHero() {
  const { colors, text } = useTheme();
  const styles = useStyles();
  const { width: screenWidth } = useWindowDimensions();
  const width = Math.min(screenWidth, 480);
  const scale = width / WIDTH;
  const started = useStarted();
  const noMotion = useReducedMotion();
  const [open, setOpen] = useState(0);

  useEffect(() => {
    if (!started || noMotion) return;
    const timer = setInterval(() => setOpen((now) => (now + 1) % FEATURES.length), CHANGE);
    return () => clearInterval(timer);
  }, [started, noMotion]);

  // Both go from 0 to 1 again and again. All movement is made from them.
  const time = useLoop(4000);
  const turn = useLoop(18000);

  const ring = useAnimatedStyle(() => ({ transform: [{ rotate: `${turn.value * 360}deg` }] }));
  const wave = useAnimatedStyle(() => ({
    opacity: 0.45 * (1 - time.value),
    transform: [{ scale: 1 + time.value * 0.9 }],
  }));
  const breathe = useAnimatedStyle(() => ({
    transform: [{ scale: 1 + 0.04 * Math.sin(time.value * 2 * Math.PI) }],
  }));

  const middle = (size) => ({
    position: 'absolute',
    left: (ORB.x - size / 2) * scale,
    top: (ORB.y - size / 2) * scale,
    width: size * scale,
    height: size * scale,
  });

  return (
    <View style={styles.hero}>
      <Text style={[text.title, styles.title]} accessibilityRole="header">
        StudyMate AI
      </Text>
      <View style={styles.wordsBox}>
        <Animated.Text
          key={open}
          entering={FadeInDown.duration(350)}
          exiting={FadeOutUp.duration(200)}
          style={[text.bodyMedium, styles.words]}
          numberOfLines={1}
          adjustsFontSizeToFit
        >
          {FEATURES[open].words}
        </Animated.Text>
      </View>

      {started && (
        // Only decoration, so a screen reader skips it.
        <View style={{ width, height: HEIGHT * scale }} aria-hidden>
          <Animated.View entering={FadeIn.duration(600)} style={StyleSheet.absoluteFill}>
            <Book width={width} height={HEIGHT * scale} />
          </Animated.View>
          {PAPERS.map((start) => (
            <Paper key={start} time={time} start={start} scale={scale} />
          ))}

          <Animated.View style={[middle(RING), ring]}>
            <Svg width="100%" height="100%" viewBox="0 0 156 156">
              <Circle cx="78" cy="78" r="72" fill="none" stroke={colors.led} strokeOpacity="0.35" strokeWidth="1.5" strokeDasharray={[4, 7]} />
              <Circle cx="78" cy="6" r="5" fill={colors.led} />
              <Circle cx="140" cy="114" r="3.5" fill={colors.led} />
              <Circle cx="16" cy="114" r="3.5" fill={colors.led} />
            </Svg>
          </Animated.View>
          <Animated.View style={[middle(ORB.size), styles.wave, wave]} />
          <Animated.View entering={ZoomIn.duration(600)} style={middle(ORB.size)}>
            <Animated.View style={[styles.orb, breathe]}>
              <LinearGradient
                colors={colors.signalGradient}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
                style={[StyleSheet.absoluteFill, styles.round]}
              />
              <View>
                <Sparkles size={40 * scale} color={colors.onSignal} />
              </View>
            </Animated.View>
          </Animated.View>

          {FEATURES.map((feature, index) => (
            <Feature key={feature.title} feature={feature} index={index} open={index === open} time={time} scale={scale} />
          ))}
        </View>
      )}
    </View>
  );
}

// A number that goes from 0 to 1 again and again. It stands still with "Remove animations" on.
function useLoop(duration) {
  const value = useSharedValue(0);
  useEffect(() => {
    value.value = withRepeat(withTiming(1, { duration, easing: Easing.linear }), -1);
  }, [value, duration]);
  return value;
}

// An open book with a light that goes up to the AI.
function Book({ width, height }) {
  const { colors } = useTheme();
  return (
    <Svg width={width} height={height} viewBox={`0 0 ${WIDTH} ${HEIGHT}`}>
      <Defs>
        <SvgGradient id="light" x1="0" y1="0" x2="0" y2="1">
          <Stop offset="0" stopColor={colors.led} stopOpacity="0" />
          <Stop offset="1" stopColor={colors.led} stopOpacity="0.5" />
        </SvgGradient>
      </Defs>
      {STARS.map(([x, y, size]) => (
        <Circle key={x} cx={x} cy={y} r={size} fill={colors.cityLight} fillOpacity="0.7" />
      ))}
      <Path d="M160 92L106 194H284L230 92Z" fill="url(#light)" />
      {/* Cover, two pages and their lines */}
      <Path d="M94 190Q146 178 195 198Q244 178 296 190V230Q244 218 195 238Q146 218 94 230Z" fill={colors.signalGradient[2]} />
      <Path d="M102 184Q150 172 195 192V230Q150 210 102 222Z" fill={colors.white} />
      <Path d="M288 184Q240 172 195 192V230Q240 210 288 222Z" fill={colors.cityLight} />
      <Path
        d="M114 192Q150 186 183 199M114 202Q150 196 183 209M114 212Q140 207 162 212M276 192Q240 186 207 199M276 202Q240 196 207 209M276 212Q250 207 228 212"
        stroke={colors.signalGradient[1]}
        strokeWidth="3"
        strokeLinecap="round"
        fill="none"
      />
    </Svg>
  );
}

// A small note that flies from the book into the AI.
function Paper({ time, start, scale }) {
  const styles = useStyles();
  const fly = useAnimatedStyle(() => {
    const part = (time.value + start) % 1;
    return {
      opacity: Math.sin(part * Math.PI),
      transform: [
        { translateX: (ORB.x - 8 + 26 * Math.sin((part + start) * 2 * Math.PI) * (1 - part)) * scale },
        { translateY: (182 - 74 * part) * scale },
        { rotate: `${(start - 0.33) * 60 * (1 - part)}deg` },
        { scale: 1 - part * 0.5 },
      ],
    };
  });
  return (
    <Animated.View style={[styles.paper, { width: 16 * scale, height: 20 * scale }, fly]}>
      <View style={styles.paperLine} />
      <View style={styles.paperLine} />
    </Animated.View>
  );
}

// A floating card. The open one is blue and a little bigger.
function Feature({ feature, index, open, time, scale }) {
  const { colors } = useTheme();
  const styles = useStyles();
  const { title, icon: Icon, left, top } = feature;

  const chosen = useSharedValue(0);
  useEffect(() => {
    chosen.value = withTiming(open ? 1 : 0, { duration: 350 });
  }, [open, chosen]);
  const float = useAnimatedStyle(() => ({
    transform: [
      { translateY: 5 * Math.sin((time.value + index / 4) * 2 * Math.PI) },
      { scale: 1 + 0.08 * chosen.value },
    ],
  }));
  const blue = useAnimatedStyle(() => ({ opacity: chosen.value }));
  const color = open ? colors.onSignal : colors.white;

  return (
    <Animated.View
      entering={ZoomIn.delay(300 + index * 120).duration(400)}
      style={{ position: 'absolute', left: left * scale, top: top * scale }}
    >
      <Animated.View style={[styles.feature, { width: 114 * scale, height: 42 * scale }, float]}>
        <Animated.View style={[StyleSheet.absoluteFill, blue]}>
          <LinearGradient
            colors={colors.signalGradient}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={StyleSheet.absoluteFill}
          />
        </Animated.View>
        <View>
          <Icon size={18 * scale} color={color} />
        </View>
        <Text style={[styles.featureText, { fontSize: 14 * scale, color }]} allowFontScaling={false}>
          {title}
        </Text>
      </Animated.View>
    </Animated.View>
  );
}

const useStyles = makeStyles(({ colors }) => ({
  hero: { alignItems: 'center' },
  title: { color: colors.white, fontSize: 36, lineHeight: 44 },
  wordsBox: { height: 28, alignSelf: 'stretch', alignItems: 'center', paddingHorizontal: space.side },
  words: { color: colors.led, textAlign: 'center' },
  round: { borderRadius: 999 },
  wave: { borderRadius: 999, backgroundColor: colors.signalGradient[1] },
  orb: {
    flex: 1,
    borderRadius: 999,
    alignItems: 'center',
    justifyContent: 'center',
    boxShadow: colors.signalShadow,
  },
  paper: {
    position: 'absolute',
    left: 0,
    top: 0,
    borderRadius: 3,
    padding: 3,
    gap: 3,
    backgroundColor: colors.white,
  },
  paperLine: { height: 2, borderRadius: 1, backgroundColor: colors.signalGradient[1] },
  feature: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: colors.signalGradient[2],
    backgroundColor: colors.cityNear,
    overflow: 'hidden',
  },
  featureText: { fontFamily: fonts.bold, zIndex: 1 }, // above the gradient in a browser
}));
