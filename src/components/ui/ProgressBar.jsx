import { View } from 'react-native';
import { makeStyles, useTheme } from '@/context/settings';
import { radius } from '@/lib/theme';

// A short metro line. value is from 0 to 1, and a station shows where it is.
export default function ProgressBar({ value, color }) {
  const { colors } = useTheme();
  const styles = useStyles();
  return (
    <View style={styles.track}>
      <View style={[styles.fill, { width: `${value * 100}%`, backgroundColor: color ?? colors.signal }]}>
        <View style={[styles.station, { borderColor: color ?? colors.signal }]} />
      </View>
    </View>
  );
}

const useStyles = makeStyles(({ colors }) => ({
  track: {
    height: 8,
    marginVertical: 4,
    borderRadius: radius.round,
    backgroundColor: colors.track,
  },
  fill: { height: '100%', minWidth: 16, borderRadius: radius.round },
  station: {
    position: 'absolute',
    right: 0,
    top: -4,
    width: 16,
    height: 16,
    borderRadius: radius.round,
    borderWidth: 4,
    backgroundColor: colors.white,
  },
}));
