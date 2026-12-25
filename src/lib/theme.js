// All colors, fonts and sizes of the app. Screens never use color codes directly.
// Components get the colors of the chosen look with useTheme() from context/settings.jsx.

const lightColors = {
  // Main button, always with white text
  signal: '#DB1F2E',
  onSignal: '#FFFFFF',
  signalGradient: ['#E02F26', '#B80F3A'],

  // Station board at night: screen headers, Today on Home, and Focus
  board: '#11151C',
  boardGradient: ['#2A3358', '#141929'],
  onBoard: 'rgba(255, 255, 255, 0.14)', // buttons on the board
  boardText: '#C5CCD6', // small text on the board
  boardLate: '#FF9C91',
  led: '#FFD34D', // times on the board
  onWhite: '#11151C', // text on white or on a light line color

  // The city behind the train on Home, Login and the start animation, from top to bottom
  skyGradient: ['#171B3F', '#54244F', '#C23B3F', '#F28A4B'],
  cityFar: '#7C2C50',
  cityNear: '#3A1B40',
  bridge: '#1A1330',
  cityLight: '#FFD98A', // windows and lamps

  // Metro map
  map: '#EEF1F5',
  water: '#CFE3F5',

  // Dark filled areas with white text: a selected chip, a tick, the student's chat message
  sign: '#11151C',
  accent: '#11151C', // icons
  link: '#0A5BC4',
  highlight: '#FFF0C2', // soft yellow box for AI and tips

  // Text and surfaces
  ink: '#11151C',
  muted: '#5A6270',
  page: '#F1F3F8', // behind the cards
  card: '#FFFFFF',
  sheet: '#FFFFFF', // bottom sheets
  soft: '#EEF1F5',
  line: '#A7AFBC',
  track: '#D9DEE6', // empty part of a progress bar
  heat: ['#E3E7EE', '#F9C9C4', '#EF8A80', '#DB1F2E', '#850F28'], // study time in the heatmap, less to more
  tabBar: '#FFFFFF',
  border: '#E1E5EB',
  danger: '#B3261E',
  dangerSoft: '#FBE9E7',
  white: '#FFFFFF',
  backdrop: 'rgba(17, 21, 28, 0.55)',
};

// Night look. Colors that are not listed here stay the same.
const darkColors = {
  ...lightColors,
  board: '#0A0D12',
  boardGradient: ['#2F3A69', '#1C2444'],
  skyGradient: ['#070A16', '#131A3A', '#3B2350', '#8A3345'],
  cityFar: '#2C1E45',
  cityNear: '#17142E',
  bridge: '#090B16',
  map: '#1D232D',
  water: '#23364C',

  sign: '#3F4B5E',
  accent: '#F2F4F7',
  link: '#8DBBFF',
  highlight: '#40361B',

  ink: '#F2F4F7',
  muted: '#A8B1BF',
  page: '#0F131A',
  card: '#1B212B',
  sheet: '#151A22',
  soft: '#252C38',
  line: '#5B6677',
  track: '#363F4E',
  heat: ['#2A313D', '#5A2630', '#93303A', '#DB4A4F', '#FFA59B'],
  tabBar: '#2A313D',
  border: '#323B49',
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

export const radius = { header: 28, sheet: 28, card: 20, input: 14, button: 16, tab: 24, round: 999 };

// Soft shadow under a card
export const shadow = '0 4px 16px rgba(23, 27, 63, 0.10)';

// The tab bar floats over the screens. tabBarSpace is the room a tab screen keeps free for it.
export const tabBarHeight = 68;
export const tabBarSpace = tabBarHeight + space.md * 2;
