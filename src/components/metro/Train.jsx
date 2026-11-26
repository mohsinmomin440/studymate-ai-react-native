import { useEffect } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Animated, {
  cancelAnimation,
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withTiming,
} from 'react-native-reanimated';
import Svg, { Circle, Defs, LinearGradient, Path, Rect, Stop } from 'react-native-svg';
import { useTheme } from '@/context/settings';
import { fonts } from '@/lib/theme';

const WIDTH = 390;
const HEIGHT = 560;
const LAMP_GAP = 90;
const LAMPS = [0, 1, 2, 3, 4, 5, 6].map((number) => number * LAMP_GAP);

// A train in a tunnel. The board above its window shows the time.
// While it is moving, the lamps on the walls pass by.
export default function Train({ time, moving, width }) {
  const { colors } = useTheme();
  const scale = width / WIDTH;
  const shift = useSharedValue(0);

  useEffect(() => {
    // Stops by itself when the phone has "Remove animations" on.
    if (moving) {
      shift.value = 0;
      shift.value = withRepeat(
        withTiming(LAMP_GAP * scale, { duration: 900, easing: Easing.linear }),
        -1
      );
    } else {
      cancelAnimation(shift);
    }
  }, [moving, scale, shift]);

  const pass = useAnimatedStyle(() => ({ transform: [{ translateY: shift.value }] }));

  return (
    <View style={[styles.box, { width, height: HEIGHT * scale }]}>
      <Animated.View style={[styles.lamps, { top: -LAMP_GAP * scale }, pass]}>
        <Svg width={width} height={(HEIGHT + LAMP_GAP) * scale} viewBox={`0 0 390 ${HEIGHT + LAMP_GAP}`}>
          {LAMPS.map((y) => (
            <Path key={y} d={`M0 ${y + 24}h14v34h-14zM376 ${y + 24}h14v34h-14z`} fill={colors.led} />
          ))}
        </Svg>
      </Animated.View>

      <Svg width={width} height={HEIGHT * scale} viewBox={`0 0 ${WIDTH} ${HEIGHT}`}>
        <Defs>
          <LinearGradient id="body" x1="0" y1="0" x2="0" y2="1">
            <Stop offset="0" stopColor={colors.signalGradient[0]} />
            <Stop offset="1" stopColor={colors.signalGradient[2]} />
          </LinearGradient>
          <LinearGradient id="beam" x1="0" y1="0" x2="0" y2="1">
            <Stop offset="0" stopColor={colors.cityLight} stopOpacity="0.55" />
            <Stop offset="1" stopColor={colors.cityLight} stopOpacity="0" />
          </LinearGradient>
        </Defs>

        {/* Tunnel and rails */}
        <Path d="M24 560V126Q24 12 140 12H250Q366 12 366 126V560Z" fill={colors.board} stroke={colors.cityFar} strokeWidth="10" />
        <Path d="M126 516L104 560M264 516L286 560" stroke={colors.line} strokeWidth="7" />
        <Path d="M100 546H290" stroke={colors.cityNear} strokeWidth="9" />

        {/* Body with a shadow on the right */}
        <Path d="M66 510V152Q66 60 158 60H232Q324 60 324 152V510Q324 532 302 532H88Q66 532 66 510Z" fill="url(#body)" />
        <Path d="M240 60Q324 64 324 152V510Q324 532 302 532H262Q284 290 240 60Z" fill={colors.cityNear} fillOpacity="0.45" />

        {/* Board, windows, stripe, lights */}
        <Rect x="86" y="96" width="218" height="92" rx="12" fill={colors.board} />
        <Path d="M90 210H300V336Q300 350 286 350H104Q90 350 90 336Z" fill={colors.water} />
        <Path d="M90 210H190L120 350H104Q90 350 90 336Z" fill={colors.cityLight} />
        <Rect x="190" y="210" width="10" height="140" fill={colors.signal} />
        <Rect x="66" y="382" width="258" height="26" fill={colors.white} />
        <Path d="M92 460L40 560H160L128 460ZM262 460L230 560H350L298 460Z" fill="url(#beam)" />
        <Circle cx="110" cy="452" r="23" fill={colors.cityLight} />
        <Circle cx="110" cy="452" r="13" fill={colors.white} />
        <Circle cx="280" cy="452" r="23" fill={colors.cityLight} />
        <Circle cx="280" cy="452" r="13" fill={colors.white} />
        <Rect x="160" y="438" width="70" height="28" rx="6" fill={colors.cityNear} />
        <Rect x="100" y="500" width="190" height="42" rx="8" fill={colors.board} />
      </Svg>

      <View style={[styles.time, { left: 86 * scale, top: 96 * scale, width: 218 * scale, height: 92 * scale }]}>
        <Text
          style={{
            fontFamily: fonts.bold,
            fontSize: 70 * scale,
            lineHeight: 88 * scale,
            color: colors.led,
            fontVariant: ['tabular-nums'],
          }}
          allowFontScaling={false}
          accessibilityRole="timer"
        >
          {time}
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  box: { overflow: 'hidden' },
  lamps: { position: 'absolute', left: 0 },
  time: { position: 'absolute', alignItems: 'center', justifyContent: 'center' },
});
