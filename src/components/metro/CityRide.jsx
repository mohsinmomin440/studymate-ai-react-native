import { useEffect } from 'react';
import { StyleSheet, useWindowDimensions, View } from 'react-native';
import Animated, { Easing, useAnimatedStyle, useSharedValue, withDelay, withTiming } from 'react-native-reanimated';
import Svg, { Circle, Path, Rect } from 'react-native-svg';
import City from '@/components/metro/City';
import SideTrain, { TRAIN_SHAPE } from '@/components/metro/SideTrain';
import { useTheme } from '@/context/settings';
import { useStarted } from '@/context/start';
import { nextStop } from '@/lib/study/metro';

// The scene is drawn on 390 x 200 and made bigger or smaller for the phone.
const WIDTH = 390;
const HEIGHT = 200;
const RAIL = 142; // the top of the bridge
const TRAIN = 124;
const START = 134; // the front of the train before the first chapter
const EXAM = 324; // the front of the train at the exam

const PILLARS = [30, 140, 250, 360];

// A train on a bridge in front of a city at night. It stops at the next unfinished
// chapter, so its place shows the real progress. Each chapter is a lamp, and the clock is the exam.
export default function CityRide({ chapters, color }) {
  const { colors } = useTheme();
  const { width: screenWidth } = useWindowDimensions();
  const width = Math.min(screenWidth, 560);
  const scale = width / WIDTH;

  const stop = nextStop(chapters);
  const place = (index) => START + ((EXAM - START) * index) / Math.max(chapters.length, 1);
  const goal = (place(stop) - TRAIN) * scale;

  const started = useStarted();
  const x = useSharedValue(-TRAIN * scale);
  useEffect(() => {
    if (!started) return;
    // The start screen needs a moment to move away.
    x.value = withDelay(250, withTiming(goal, { duration: 1100, easing: Easing.out(Easing.cubic) }));
  }, [goal, x, started]);
  const drive = useAnimatedStyle(() => ({ transform: [{ translateX: x.value }] }));

  return (
    <View
      style={[styles.scene, { width, height: HEIGHT * scale }]}
      accessible
      accessibilityRole="image"
      accessibilityLabel={`Train to the exam, ${stop} of ${chapters.length} chapters passed`}
    >
      <Svg width={width} height={HEIGHT * scale} viewBox={`0 0 ${WIDTH} ${HEIGHT}`}>
        <City />

        {/* The bridge */}
        {PILLARS.map((left) => (
          <Path key={left} d={`M${left - 24} 154Q${left - 9} 156 ${left - 9} 172V200H${left + 9}V172Q${left + 9} 156 ${left + 24} 154Z`} fill={colors.bridge} />
        ))}
        <Rect x="0" y={RAIL} width={WIDTH} height="14" fill={colors.bridge} />

        {/* A lamp for each chapter. It is on when the chapter is finished. */}
        {chapters.map((chapter, index) => (
          <Circle
            key={chapter.id}
            cx={place(index)}
            cy={RAIL + 7}
            r="3.5"
            fill={chapter.is_completed ? colors.cityLight : colors.bridge}
            stroke={colors.cityLight}
            strokeWidth="1.5"
          />
        ))}

        {/* The clock of the exam station */}
        <Rect x="347" y="92" width="6" height="50" fill={colors.white} />
        <Circle cx="350" cy="82" r="17" fill={colors.white} />
        <Circle cx="350" cy="82" r="12.5" fill={colors.board} />
        <Path d="M350 74V82L356 86" stroke={colors.white} strokeWidth="2.5" strokeLinecap="round" fill="none" />
      </Svg>

      <Animated.View style={[styles.train, { top: (RAIL - TRAIN / TRAIN_SHAPE + 2) * scale }, drive]}>
        <SideTrain width={TRAIN * scale} color={color} />
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  scene: { alignSelf: 'center', overflow: 'hidden' },
  train: { position: 'absolute', left: 0 },
});
