import { LinearGradient } from 'expo-linear-gradient';
import { useEffect, useEffectEvent } from 'react';
import { Pressable, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import Animated, {
  Easing,
  FadeOut,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';
import SideTrain, { TRAIN_SHAPE } from '@/components/metro/SideTrain';
import { makeStyles, useTheme } from '@/context/settings';
import { fonts } from '@/lib/theme';

const DRIVE = 1700; // ms the train needs to cross the screen
const TRAIN = 420;

// The start of the app: a train drives past and leaves the name behind it. A tap skips it.
export default function StartScreen({ onDone }) {
  const { colors } = useTheme();
  const styles = useStyles();
  const { width } = useWindowDimensions();
  const noMotion = useReducedMotion();

  // The back of the train. The name is shown up to this place.
  const back = useSharedValue(-TRAIN);
  useEffect(() => {
    back.value = withTiming(width + 20, { duration: DRIVE, easing: Easing.inOut(Easing.quad) });
  }, [back, width]);
  const drive = useAnimatedStyle(() => ({ transform: [{ translateX: back.value }] }));
  const show = useAnimatedStyle(() => ({ width: Math.max(0, Math.min(width, back.value + 20)) }));

  const finish = useEffectEvent(onDone);
  useEffect(() => {
    const timer = setTimeout(() => finish(), noMotion ? 700 : DRIVE + 500);
    return () => clearTimeout(timer);
  }, [noMotion]);

  return (
    <Animated.View exiting={FadeOut.duration(350)} style={StyleSheet.absoluteFill}>
      <Pressable onPress={onDone} style={styles.flex} accessibilityLabel="StudyMate AI is opening">
        <LinearGradient colors={colors.skyGradient} style={styles.screen}>
          <View style={styles.track}>
            <Animated.View style={[styles.name, show]}>
              <View style={[styles.words, { width }]}>
                <Text style={styles.title} allowFontScaling={false}>
                  StudyMate AI
                </Text>
                <Text style={styles.note} allowFontScaling={false}>
                  Next stop: your exam
                </Text>
              </View>
            </Animated.View>
            <Animated.View style={[styles.train, drive]}>
              <SideTrain width={TRAIN} color={colors.signal} />
            </Animated.View>
          </View>
          <View style={styles.rail} />
        </LinearGradient>
      </Pressable>
    </Animated.View>
  );
}

const useStyles = makeStyles(({ colors }) => ({
  flex: { flex: 1 },
  screen: { flex: 1, justifyContent: 'center' },
  track: { height: TRAIN / TRAIN_SHAPE, overflow: 'hidden' },
  name: { height: '100%', overflow: 'hidden' },
  words: { height: '100%', alignItems: 'center', justifyContent: 'center' },
  title: { fontFamily: fonts.bold, fontSize: 46, lineHeight: 56, color: colors.white },
  note: { fontFamily: fonts.medium, fontSize: 18, lineHeight: 26, color: colors.white },
  train: { position: 'absolute', left: 0, top: 4 },
  rail: { height: 6, backgroundColor: colors.bridge },
}));
