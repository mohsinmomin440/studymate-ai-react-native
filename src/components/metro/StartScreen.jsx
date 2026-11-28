import { LinearGradient } from 'expo-linear-gradient';
import { useEffect, useEffectEvent } from 'react';
import { Pressable, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import Animated, {
  Easing,
  FadeOut,
  interpolate,
  SlideOutUp,
  useAnimatedStyle,
  useDerivedValue,
  useReducedMotion,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';
import Svg from 'react-native-svg';
import City, { CITY_HEIGHT, CITY_WIDTH } from '@/components/metro/City';
import SideTrain, { TRAIN_SHAPE } from '@/components/metro/SideTrain';
import { makeStyles, useTheme } from '@/context/settings';
import { fonts } from '@/lib/theme';

const DRIVE = 1000; // ms the train needs to cross the screen
const TRAIN = 420;
const CITY_MOVE = 50; // the city moves a little to the left, so the train looks faster

// The start of the app: a train drives past a city and leaves the name behind it. Then the
// picture goes up like a curtain and Home is under it. A tap skips it.
// Only transforms are animated, because they do not need a new layout for each frame.
export default function StartScreen({ onDone }) {
  const { colors } = useTheme();
  const styles = useStyles();
  const { width } = useWindowDimensions();
  const noMotion = useReducedMotion();
  const cityWidth = width + CITY_MOVE;

  // drive goes from 0 to 1. back is the place of the back of the train.
  const drive = useSharedValue(0);
  useEffect(() => {
    drive.value = withTiming(1, { duration: DRIVE, easing: Easing.inOut(Easing.quad) });
  }, [drive]);

  const back = useDerivedValue(() => interpolate(drive.value, [0, 1], [-TRAIN, width + 20]));
  const train = useAnimatedStyle(() => ({ transform: [{ translateX: back.value }] }));
  const city = useAnimatedStyle(() => ({ transform: [{ translateX: -CITY_MOVE * drive.value }] }));
  // The name stands still inside a window that opens behind the train.
  const closed = useDerivedValue(() => Math.min(0, back.value + 20 - width));
  const opening = useAnimatedStyle(() => ({ transform: [{ translateX: closed.value }] }));
  const still = useAnimatedStyle(() => ({ transform: [{ translateX: -closed.value }] }));

  const finish = useEffectEvent(onDone);
  useEffect(() => {
    const timer = setTimeout(() => finish(), noMotion ? 400 : DRIVE + 250);
    return () => clearTimeout(timer);
  }, [noMotion]);

  return (
    <Animated.View
      exiting={noMotion ? FadeOut.duration(200) : SlideOutUp.duration(380).easing(Easing.in(Easing.cubic))}
      style={StyleSheet.absoluteFill}
    >
      <Pressable onPress={onDone} style={styles.flex} accessibilityLabel="StudyMate AI is opening">
        <LinearGradient colors={colors.skyGradient} style={styles.screen}>
          <Animated.View style={city}>
            <Svg
              width={cityWidth}
              height={(cityWidth * CITY_HEIGHT) / CITY_WIDTH}
              viewBox={`0 0 ${CITY_WIDTH} ${CITY_HEIGHT}`}
            >
              <City />
            </Svg>
          </Animated.View>
          <View style={styles.track}>
            <Animated.View style={[styles.window, opening]}>
              <Animated.View style={[styles.words, still]}>
                <Text style={styles.title} allowFontScaling={false}>
                  StudyMate AI
                </Text>
                <Text style={styles.note} allowFontScaling={false}>
                  Next stop: your exam
                </Text>
              </Animated.View>
            </Animated.View>
            <Animated.View style={[styles.train, train]}>
              <SideTrain width={TRAIN} color={colors.signal} />
            </Animated.View>
          </View>
          <View style={styles.rail} />
          <View style={styles.pillars}>
            <View style={styles.pillar} />
            <View style={styles.pillar} />
            <View style={styles.pillar} />
          </View>
        </LinearGradient>
      </Pressable>
    </Animated.View>
  );
}

const useStyles = makeStyles(({ colors }) => ({
  flex: { flex: 1 },
  screen: { flex: 1, justifyContent: 'flex-end', overflow: 'hidden' },
  // The houses stand on this dark wall, so the white name is easy to read. One pixel over the
  // city, so no line is seen between them.
  track: { height: TRAIN / TRAIN_SHAPE + 8, marginTop: -1, overflow: 'hidden', backgroundColor: colors.cityNear },
  window: { height: '100%', overflow: 'hidden' },
  words: { height: '100%', alignItems: 'center', justifyContent: 'center' },
  title: { fontFamily: fonts.bold, fontSize: 46, lineHeight: 56, color: colors.white },
  note: { fontFamily: fonts.medium, fontSize: 18, lineHeight: 26, color: colors.white },
  train: { position: 'absolute', left: 0, bottom: -4 },
  rail: { height: 16, backgroundColor: colors.bridge },
  pillars: { height: '34%', flexDirection: 'row', justifyContent: 'space-around' },
  pillar: { width: 26, backgroundColor: colors.bridge },
}));
