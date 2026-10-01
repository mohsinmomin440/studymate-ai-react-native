// All colors, fonts and sizes of the app. Screens never use color codes directly.
// Components get the colors of the chosen look with useTheme() from context/settings.jsx.

// The brand blues, from light to strong, and the night behind them.
const blue = { light: '#8EB2EA', middle: '#77A1E3', strong: '#5C8BD7' };
const night = '#0B0E16';

const lightColors = {
  // Main button, always with dark text. White is hard to read on these blues.
  signal: blue.strong,
  onSignal: night,
  signalGradient: [blue.light, blue.middle, blue.strong],
  signalShadow: '0 8px 20px rgba(92, 139, 215, 0.38)', // blue light under the main button
  shine: 'rgba(255, 255, 255, 0.55)', // the light that moves over the main button
  plainGradient: ['#FFFFFF', '#E4EDFB'], // second button

  // Night board: screen headers, Today on Home, and Focus
  board: night,
  boardGradient: ['#2D4A7E', '#111A2E'],
  onBoard: 'rgba(142, 178, 234, 0.20)', // buttons on the board
  boardText: '#BECBE0', // small text on the board
  boardLate: '#FFA69E',
  led: '#B9D1F5', // times on the board
  onWhite: night, // text on white or on a light line color

  // The city behind the train on Home, Login and the start animation, from top to bottom
  skyGradient: [night, '#1B2C50', '#3F67AC', '#8EB2EA'],
  cityFar: '#34558F',
  cityNear: '#14213E',
  bridge: night,
  cityLight: '#DCE8FB', // moon, windows and lamps

  // Metro map
  map: '#E9F0FC',
  water: '#C9DBF6',

  // Filled areas with white text: a switch, a tick
  sign: '#3765B0',
  accent: '#3765B0', // icons
  link: '#2F5BA3',
  highlight: '#DDE9FB', // soft blue box for AI and tips

  // Text and surfaces
  ink: night,
  muted: '#556178',
  page: '#F1F5FC', // behind the cards
  card: '#FFFFFF',
  sheet: '#FFFFFF', // bottom sheets
  soft: '#E9F0FA',
  line: '#9DABC2',
  track: '#D7E2F3', // empty part of a progress bar
  heat: ['#E3EAF5', '#BCD3F6', '#8EB2EA', '#5C8BD7', '#274B87'], // study time in the heatmap, less to more
  tabBar: '#FFFFFF',
  border: '#D5E0F1',
  danger: '#B3261E',
  dangerSoft: '#FBE9E7',
  white: '#FFFFFF',
  backdrop: 'rgba(11, 14, 22, 0.6)',
};

// Night look. Colors that are not listed here stay the same.
const darkColors = {
  ...lightColors,
  signal: blue.light,
  plainGradient: ['#212C44', '#151C2C'],
  boardGradient: ['#22365F', '#121A2C'],
  skyGradient: ['#05070C', night, '#1A2A4B', '#416AB0'],
  cityFar: '#223A68',
  cityNear: '#101A30',
  bridge: '#05070C',
  map: '#141C2D',
  water: '#1D2E50',

  accent: blue.light,
  link: '#A5C2F0',
  highlight: '#1B2A47',

  ink: '#F0F4FB',
  muted: '#A3B0C6',
  page: night,
  card: '#151B29',
  sheet: '#111723',
  soft: '#1F283A',
  line: '#5A6984',
  track: '#2B374E',
  heat: ['#1F283A', '#2C4470', '#456EB3', '#77A1E3', '#C4D8F8'],
  tabBar: '#1A2233',
  border: '#2A364D',
  danger: '#FFA69E',
  dangerSoft: '#43252B',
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

export const radius = { header: 28, sheet: 28, card: 20, input: 14, button: 16, tab: 24, round: 999 };

// Soft shadow under a card
export const shadow = '0 4px 16px rgba(29, 53, 99, 0.12)';

// The tab bar floats over the screens. tabBarSpace is the room a tab screen keeps free for it.
export const tabBarHeight = 68;
export const tabBarSpace = tabBarHeight + space.md * 2;
