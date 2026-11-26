import { useId } from 'react';
import Svg, { Defs, LinearGradient, Path, Rect, Stop } from 'react-native-svg';
import { useTheme } from '@/context/settings';
import { darker } from '@/lib/study/metro';

export const TRAIN_SHAPE = 200 / 50; // width / height

const WINDOWS = [14, 34, 54, 104, 124, 144];

// The train from the side, driving to the right. color is its line color.
export default function SideTrain({ width, color }) {
  const { colors } = useTheme();
  const id = useId(); // two trains on one screen must not share a gradient

  return (
    <Svg width={width} height={width / TRAIN_SHAPE} viewBox="0 0 200 50">
      <Defs>
        <LinearGradient id={id} x1="0" y1="0" x2="0" y2="1">
          <Stop offset="0" stopColor={color} />
          <Stop offset="1" stopColor={darker(color, 0.4)} />
        </LinearGradient>
      </Defs>
      {/* Wheels, then the back coach, the joint and the front coach */}
      <Path d="M14 42h22v5h-22zM60 42h22v5h-22zM104 42h22v5h-22zM156 42h22v5h-22z" fill={colors.board} />
      <Path d="M8 6H90V42H8Q2 42 2 36V12Q2 6 8 6Z" fill={`url(#${id})`} />
      <Rect x="89" y="11" width="6" height="28" fill={colors.board} />
      <Path d="M94 6H164Q184 8 197 32Q200 42 190 42H94Z" fill={`url(#${id})`} />
      {/* Light on the roof, windows, stripe, front window and lamp */}
      <Path d="M8 8H90M94 8H163" stroke={colors.white} strokeOpacity="0.45" strokeWidth="2" />
      {WINDOWS.map((x) => (
        <Rect key={x} x={x} y="14" width="15" height="11" rx="2.5" fill={colors.cityLight} />
      ))}
      <Path d="M165 14Q176 16 183 25H165Z" fill={colors.water} />
      <Path d="M2 31H89V34.500H2zM95 31H196L197 34.500H95Z" fill={colors.white} />
      <Rect x="188" y="36" width="8" height="4" rx="2" fill={colors.cityLight} />
    </Svg>
  );
}
