import { useState } from 'react';
import { Image, Text, View } from 'react-native';
import { makeStyles } from '@/context/settings';
import { fonts } from '@/lib/theme';

// Profile photo, or the first letter of the name when there is no photo.
export default function Avatar({ name, url, size = 48 }) {
  const styles = useStyles();
  const [brokenUrl, setBrokenUrl] = useState(null);
  const circle = { width: size, height: size, borderRadius: size / 2 };

  if (url && url !== brokenUrl) {
    return (
      <Image
        source={{ uri: url }}
        style={circle}
        onError={() => setBrokenUrl(url)}
        accessibilityLabel={`Photo of ${name}`}
      />
    );
  }

  return (
    <View style={[circle, styles.letterBox]}>
      <Text style={[styles.letter, { fontSize: size * 0.42 }]} allowFontScaling={false}>
        {name.trim().charAt(0).toUpperCase()}
      </Text>
    </View>
  );
}

const useStyles = makeStyles(({ colors }) => ({
  letterBox: { backgroundColor: colors.highlight, alignItems: 'center', justifyContent: 'center' },
  letter: { fontFamily: fonts.bold, color: colors.ink },
}));
