import { useEffect } from 'react';
import { useWindowDimensions } from 'react-native';
import Animated, {
  interpolate,
  useAnimatedProps,
  useSharedValue,
  withDelay,
  withTiming,
} from 'react-native-reanimated';
import Svg, { Circle, G, Path, Rect, Text as SvgText } from 'react-native-svg';
import { useTheme } from '@/context/settings';
import { cornersUntil, cornerSteps, isLightColor, nextStop, pointAt } from '@/lib/study/metro';
import { toHex } from '@/lib/subjectLook';
import { fonts } from '@/lib/theme';

const AnimatedCircle = Animated.createAnimatedComponent(Circle);

const WIDTH = 390;
const HEIGHT = 250;

// The line of the next exam. Its last corner is the exam.
const MAIN = [[40, 158], [116, 158], [202, 84], [308, 84], [350, 126], [350, 158]];
const MAIN_STEPS = cornerSteps(MAIN);
const MAIN_X = MAIN.map((corner) => corner[0]);
const MAIN_Y = MAIN.map((corner) => corner[1]);

// Lines of up to 3 other subjects, with the place of the name and of two stations.
const OTHERS = [
  { corners: [[20, 40], [120, 40], [190, 110], [190, 260]], tag: [28, 4], stops: [[60, 40], [190, 200]] },
  { corners: [[-10, 130], [110, 130], [150, 90], [400, 90]], tag: [16, 90], stops: [[28, 130], [368, 90]] },
  { corners: [[222, -10], [222, 130], [250, 158], [250, 260]], tag: [264, 214], stops: [[222, 30], [250, 226]] },
];

const draw = (corners) => 'M' + corners.map((corner) => corner.join(' ')).join('L');
const short = (words, most) => (words.length > most ? `${words.slice(0, most - 1)}…` : words);

// main: the subject of the next exam, or null. others: the other subjects.
export default function MetroMap({ main, others }) {
  const { colors } = useTheme();
  const { width } = useWindowDimensions();

  return (
    <Svg
      width="100%"
      height={Math.min((width * HEIGHT) / WIDTH, 400)}
      viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
      preserveAspectRatio="xMidYMid slice"
      style={{ backgroundColor: colors.map }}
      accessibilityRole="image"
      accessibilityLabel={main ? `Metro map of ${main.name}` : 'Metro map'}
    >
      <Path
        d="M-10 200C70 140 120 240 200 220S330 80 400 100V150C330 130 290 250 205 266S70 190-10 250Z"
        fill={colors.water}
      />
      {others.slice(0, OTHERS.length).map((subject, index) => (
        <OtherLine key={subject.id} subject={subject} route={OTHERS[index]} />
      ))}
      {main && <MainLine subject={main} />}
    </Svg>
  );
}

function OtherLine({ subject, route }) {
  const { colors } = useTheme();
  const color = toHex(subject.color_hex);
  return (
    <>
      <Path d={draw(route.corners)} fill="none" stroke={color} strokeWidth="11" strokeLinejoin="round" />
      {route.stops.map(([x, y]) => (
        <Circle key={x} cx={x} cy={y} r="6" fill={colors.white} stroke={color} strokeWidth="3" />
      ))}
      <Tag words={subject.name} color={color} place={route.tag} />
    </>
  );
}

// One station for each chapter, then the exam. The finished part of the line is stronger.
function MainLine({ subject }) {
  const { colors } = useTheme();
  const color = toHex(subject.color_hex);
  const { chapters } = subject;
  const stop = nextStop(chapters);
  const place = (index) => index / Math.max(chapters.length, 1);
  const size = Math.min(6.5, 110 / Math.max(chapters.length, 1)); // many chapters: smaller stations

  return (
    <>
      <G fill="none" strokeLinejoin="round" strokeLinecap="round">
        <Path d={draw(MAIN)} stroke={colors.map} strokeWidth="24" />
        <Path d={draw(MAIN)} stroke={color} strokeWidth="15" strokeOpacity="0.38" />
        {stop > 0 && <Path d={draw(cornersUntil(MAIN, place(stop)))} stroke={color} strokeWidth="15" />}
      </G>
      {chapters.map((chapter, index) => {
        const [x, y] = pointAt(MAIN, place(index));
        return (
          <Circle
            key={chapter.id}
            cx={x}
            cy={y}
            r={size}
            fill={chapter.is_completed ? color : colors.white}
            stroke={chapter.is_completed ? colors.white : color}
            strokeWidth="2.5"
          />
        );
      })}

      {/* The exam */}
      <Rect x="335" y="144" width="30" height="30" rx="7" fill={colors.ink} />
      <Path d="M343 153h14M343 159.500h14M343 166h8" stroke={colors.sheet} strokeWidth="2.6" />
      <SvgText x="350" y="192" fontSize="14" fontFamily={fonts.bold} fill={colors.ink} textAnchor="middle">
        Exam
      </SvgText>

      <Tag words={subject.name} color={color} place={[16, 176]} />
      {chapters.length > 0 && <Marker part={place(stop)} color={color} />}
    </>
  );
}

// The train: a ring that moves along the line when a chapter is finished.
function Marker({ part, color }) {
  const { colors } = useTheme();
  const position = useSharedValue(0);

  useEffect(() => {
    position.value = withDelay(300, withTiming(part, { duration: 1200 }));
  }, [part, position]);

  const place = useAnimatedProps(() => ({
    cx: interpolate(position.value, MAIN_STEPS, MAIN_X),
    cy: interpolate(position.value, MAIN_STEPS, MAIN_Y),
  }));

  return (
    <>
      <AnimatedCircle animatedProps={place} r="13" fill={colors.white} stroke={colors.onWhite} strokeWidth="5" />
      <AnimatedCircle animatedProps={place} r="5.5" fill={color} />
    </>
  );
}

// The name of a line in a colored box.
function Tag({ words, color, place: [x, y] }) {
  const { colors } = useTheme();
  const name = short(words, 12);
  const width = name.length * 8.4 + 18;
  return (
    <>
      <Rect x={x} y={y} width={width} height="25" rx="5" fill={color} />
      <SvgText
        x={x + width / 2}
        y={y + 17.5}
        fontSize="14"
        fontFamily={fonts.bold}
        fill={isLightColor(color) ? colors.onWhite : colors.white}
        textAnchor="middle"
      >
        {name}
      </SvgText>
    </>
  );
}
