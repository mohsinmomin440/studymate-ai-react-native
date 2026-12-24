import AsyncStorage from '@react-native-async-storage/async-storage';
import { createContext, useContext, useEffect, useState } from 'react';
import { Appearance, Platform, StyleSheet } from 'react-native';
import { themes } from '@/lib/theme';

const STORAGE_KEY = 'settings';

const SettingsContext = createContext(null);

// { dark, lock, loaded, change }. These choices stay on this phone only.
export function useSettings() {
  return useContext(SettingsContext);
}

export function SettingsProvider({ children }) {
  const [settings, setSettings] = useState({ dark: false, lock: false });
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    AsyncStorage.getItem(STORAGE_KEY)
      .then((saved) => saved && setSettings(JSON.parse(saved)))
      .finally(() => setLoaded(true));
  }, []);

  // The date picker and other Android dialogs use the same look.
  useEffect(() => {
    if (Platform.OS !== 'web') Appearance.setColorScheme(settings.dark ? 'dark' : 'light');
  }, [settings.dark]);

  // change({ dark: true })
  function change(values) {
    const newSettings = { ...settings, ...values };
    setSettings(newSettings);
    AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(newSettings));
  }

  return (
    <SettingsContext.Provider value={{ ...settings, loaded, change }}>
      {children}
    </SettingsContext.Provider>
  );
}

// { dark, colors, text } of the chosen look.
export function useTheme() {
  return useSettings().dark ? themes.dark : themes.light;
}

// Like StyleSheet.create, but with colors. It makes a light and a dark copy once,
// and returns a hook that gives the right one:
//   const useStyles = makeStyles(({ colors }) => ({ box: { backgroundColor: colors.soft } }));
export function makeStyles(create) {
  const light = StyleSheet.create(create(themes.light));
  const dark = StyleSheet.create(create(themes.dark));
  return () => (useSettings().dark ? dark : light);
}
