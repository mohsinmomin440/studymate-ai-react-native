import { Text } from 'react-native';
import { friendlyError } from '@/lib/errors';
import { useTheme } from '@/context/settings';

// Shows a readable message when something failed, and nothing otherwise.
export default function ErrorText({ error }) {
  const { colors, text } = useTheme();
  if (!error) return null;
  return (
    <Text style={[text.body, { color: colors.danger }]} accessibilityLiveRegion="polite">
      {friendlyError(error)}
    </Text>
  );
}
