// All colors, fonts and sizes of the app. Screens never use color codes directly.
// Components get the colors of the chosen look with useTheme() from context/settings.jsx.

const lightColors = {
  // Main button, always with white text
  signal: '#DB1F2E',
  signalPressed: '#B31422',
  onSignal: '#FFFFFF',

  // Black station board: screen headers, Today on Home, and Focus
  board: '#11151C',
  boardSoft: '#2A313D', // buttons and lines on the board
  boardText: '#C5CCD6', // small text on the board
  boardLate: '#FF9C91',
  led: '#FFD34D', // times on the board
  whitePressed: '#DDE2E9', // a white button on the board while it is pressed
  onWhite: '#11151C', // text on white or on a light line color

  // Metro map
  map: '#EEF1F5',
  water: '#CFE3F5',

  // Dark filled areas with white text: a selected chip, a tick, the student's chat message
  sign: '#11151C',
  signPressed: '#2A313D',
  accent: '#11151C', // icons
  link: '#0A5BC4',
  highlight: '#FFF0C2', // soft yellow box for AI and tips

  // Text and surfaces
  ink: '#11151C',
  muted: '#5A6270',
  sheet: '#FFFFFF',
  soft: '#EEF1F5',
  line: '#A7AFBC',
  track: '#D9DEE6', // empty part of a progress bar
  tabBar: '#FFFFFF',
  tabBorder: '#E1E5EB',
  danger: '#B3261E',
  dangerSoft: '#FBE9E7',
  white: '#FFFFFF',
  backdrop: 'rgba(17, 21, 28, 0.55)',
};

// Night look. Colors that are not listed here stay the same.
const darkColors = {
  ...lightColors,
  board: '#0A0D12',
  map: '#1D232D',
  water: '#23364C',

  sign: '#3F4B5E',
  signPressed: '#526078',
  accent: '#F2F4F7',
  link: '#8DBBFF',
  highlight: '#40361B',

  ink: '#F2F4F7',
  muted: '#A8B1BF',
  sheet: '#151A22',
  soft: '#252C38',
  line: '#5B6677',
  track: '#363F4E',
  tabBar: '#2A313D',
  tabBorder: '#3A4453',
  danger: '#FF9C91',
  dangerSoft: '#46252A',
  backdrop: 'rgba(0, 0, 0, 0.7)',
};

// Font names are loaded in app/_layout.jsx
export const fonts = {
  regular: 'Overpass_400Regular',
  medium: 'Overpass_600SemiBold',
  bold: 'Overpass_800ExtraBold',
};

const makeText = (colors) => ({
  title: { fontFamily: fonts.bold, fontSize: 30, lineHeight: 37, color: colors.ink },
  heading: { fontFamily: fonts.bold, fontSize: 21, lineHeight: 28, color: colors.ink },
  body: { fontFamily: fonts.regular, fontSize: 16, lineHeight: 24, color: colors.ink },
  bodyMedium: { fontFamily: fonts.medium, fontSize: 16, lineHeight: 23, color: colors.ink },
  button: { fontFamily: fonts.bold, fontSize: 17, lineHeight: 23, color: colors.ink },
  small: { fontFamily: fonts.regular, fontSize: 14, lineHeight: 20, color: colors.muted },
});

export const themes = {
  light: { dark: false, colors: lightColors, text: makeText(lightColors) },
  dark: { dark: true, colors: darkColors, text: makeText(darkColors) },
};

export const space = { xs: 4, sm: 8, md: 12, lg: 16, xl: 24, side: 20 };

export const radius = { sheet: 20, card: 12, input: 10, button: 10, tab: 22, round: 999 };

// The tab bar floats over the screens. tabBarSpace is the room a tab screen keeps free for it.
export const tabBarHeight = 64;
export const tabBarSpace = tabBarHeight + space.md * 2;
