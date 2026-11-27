import { Circle, Path, Rect } from 'react-native-svg';
import { useTheme } from '@/context/settings';

// The city is drawn on 390 x 142. It is used inside an Svg.
export const CITY_WIDTH = 390;
export const CITY_HEIGHT = 142;

const FAR = 'M0 142V84H26V62H50V96H74V48H82V40H90V48H98V104H124V72H156V94H180V54H206V88H232V66H240V56H246V66H254V100H282V76H312V92H336V58H362V86H390V142Z';
const NEAR = 'M0 142V108H20V92H46V116H70V100H96V122H134V102H160V118H196V96H222V114H254V106H278V124H306V104H330V120H352V98H376V112H390V142Z';
const WINDOWS = [[28, 100], [36, 108], [78, 108], [86, 116], [142, 110], [150, 120], [204, 104], [212, 112], [262, 114], [312, 112], [320, 122], [360, 106], [366, 116]];

const STARS = [[24, 30, 1.2], [66, 14, 1.6], [112, 26, 1], [150, 44, 1.4], [190, 12, 1.2], [226, 34, 1], [338, 18, 1.6], [372, 40, 1.1]];

// The stars, the moon, two rows of houses and the lights in their windows.
export default function City() {
  const { colors } = useTheme();
  return (
    <>
      {STARS.map(([left, top, size]) => (
        <Circle key={left} cx={left} cy={top} r={size} fill={colors.cityLight} fillOpacity="0.8" />
      ))}
      <Circle cx="282" cy="66" r="54" fill={colors.cityLight} fillOpacity="0.08" />
      <Circle cx="282" cy="66" r="44" fill={colors.cityLight} fillOpacity="0.12" />
      <Circle cx="282" cy="66" r="34" fill={colors.cityLight} />
      <Path d={FAR} fill={colors.cityFar} />
      <Path d={NEAR} fill={colors.cityNear} />
      {WINDOWS.map(([left, top]) => (
        <Rect key={left} x={left} y={top} width="4" height="5" fill={colors.cityLight} />
      ))}
    </>
  );
}
