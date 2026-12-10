import { Text, View } from 'react-native';
import Svg, { Line, Path } from 'react-native-svg';
import Card from '@/components/ui/Card';
import { makeStyles, useTheme } from '@/context/settings';
import { memoryCurve } from '@/lib/study/readiness';
import { space } from '@/lib/theme';

// The chart is drawn on 300 x 100. The top is 100% and the bottom is 0%.
const WIDTH = 300;
const HEIGHT = 100;

// The forgetting curve of a deck for the next 14 days. Shows nothing before the first review.
export default function MemoryCurve({ cards }) {
  const { colors, text } = useTheme();
  const styles = useStyles();
  const curve = memoryCurve(cards);
  if (curve.length === 0) return null;

  const last = curve.length - 1;
  const line = 'M' + curve.map((percent, day) => `${(day * WIDTH) / last} ${HEIGHT - percent}`).join('L');

  return (
    <Card style={styles.card}>
      <Text style={text.button} accessibilityRole="header">
        Memory curve
      </Text>
      <Text style={text.small}>
        You remember about {curve[0]}% of the reviewed cards now. Without a review it is {curve[last]}% in 14 days.
      </Text>
      <Svg width="100%" height={110} viewBox={`0 0 ${WIDTH} ${HEIGHT}`} preserveAspectRatio="none">
        <Line x1="0" y1="50" x2={WIDTH} y2="50" stroke={colors.border} strokeWidth="1" />
        <Line x1="0" y1="99" x2={WIDTH} y2="99" stroke={colors.border} strokeWidth="1" />
        <Path d={`${line}V${HEIGHT}H0Z`} fill={colors.signal} opacity="0.14" />
        <Path d={line} stroke={colors.signal} strokeWidth="3" fill="none" />
      </Svg>
      <View style={styles.days}>
        <Text style={text.small}>Today</Text>
        <Text style={text.small}>14 days</Text>
      </View>
    </Card>
  );
}

const useStyles = makeStyles(() => ({
  card: { gap: space.sm },
  days: { flexDirection: 'row', justifyContent: 'space-between' },
}));
