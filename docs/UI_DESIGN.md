# UI Design: Metro Express

**Idea:** studying for an exam is a metro ride. A subject is a line, a chapter is a station, and the exam is the last station. The train on Home is not decoration. Its place shows real progress.

Screens: [Start](../design/v6/app/start.png), [Home](../design/v6/app/home.png), [Home, dark](../design/v6/app/home-dark.png), [Login](../design/v6/app/login.png), [Login, dark](../design/v6/app/login-dark.png), [Subject](../design/v6/app/subject.png), [Focus](../design/v6/app/focus.png), [Stats](../design/v6/app/stats.png). They were taken in a browser with sample data. Other images in `design/` are old ideas or mockups.

## Colors

The brand is three blues on a night background: `#8EB2EA`, `#77A1E3`, `#5C8BD7` and `#0B0E16`.

| Name | Light | Dark | Used for |
|---|---|---|---|
| signalGradient | The three blues | Same | Main button, open tab, selected chip, profile pass. Dark text, because white is hard to read on it |
| signal | `#5C8BD7` | `#8EB2EA` | Progress, readiness ring |
| plainGradient | `#FFFFFF` to `#E4EDFB` | `#212C44` to `#151C2C` | Second button |
| boardGradient | `#2D4A7E` to `#111A2E` | `#22365F` to `#121A2C` | Headers, Today on Home, Focus, dark button |
| skyGradient | Night to light blue | Darker night to blue | Sky on Home, Login and the start |
| led | `#B9D1F5` | Same | Times and countdowns on the board |
| highlight | `#DDE9FB` | `#1B2A47` | AI summary and tips |
| heat | Light to dark blue | Dark to light blue | Study heatmap, less to more |
| page, card | `#F1F5FC`, `#FFFFFF` | `#0B0E16`, `#151B29` | Screen and the cards on it |
| ink, muted | `#0B0E16`, `#556178` | `#F0F4FB`, `#A3B0C6` | Main and small text |

The full list is in `src/lib/theme.js`. Line colors are the subject colors in `src/lib/subjectLook.js`. `darker()` in `src/lib/study/metro.js` makes the dark end of a gradient in a line color.

## Font: Overpass

Overpass is based on the letters of road signs, so it fits the station boards.

| Style | Size | Weight |
|---|---|---|
| Title | 30 (34 on Home and Login) | 800 |
| Heading | 21 | 800 |
| Button | 17 | 800 |
| Body | 16 | 400 or 600 |
| Small | 14 | 400 |

## Sizes

- Screen side space: 20
- Gaps: 4, 8, 12, 16, 24
- Corners: header and sheet 28, card 20, button 16, input 14
- Tab bar: 68 high, floats 12 above the bottom
- Smallest tap area: about 48 × 48. "Start" on a chapter is 46 high and its edit button is 40 wide

## Layout

1. Home: night sky, moon, city and train on top. The next card lies a little over the bridge. Login: the same sky with an open book and the AI.
2. Other screens: a gradient header with round corners and a metro line in it. A subject uses its line color.
3. Content is in cards on a plain page.
4. One blue gradient button for the most important action.
5. The tab bar floats over the five tab screens. The bar hides while the keyboard is open.

## Components

| Component | Note |
|---|---|
| StartScreen | The start of the app: a train leaves the name behind it |
| StudyHero | On Login: notes fly from a book into the AI, and cards show what comes out |
| Switcher | Two choices in one bar with a sliding gradient: Log in or Create account |
| CityRide | Train on a bridge. Each chapter is a lamp, the clock is the exam |
| SideTrain, Train | The train from the side, and from the front with the Focus time |
| MetroMap | On Subjects: the next exam's subject and up to 3 others |
| TicketCard | On Home: readiness score and the best next step |
| Gauge, ReadinessSheet | The score in a ring, and why it is that number |
| Heatmap | Study time of the last 12 weeks |
| Header, Screen | Header, and header with content. `color` gives a line color |
| TabBar | The floating bottom navigation |
| Button | `primary` blue gradient, `dark` night gradient, `plain` soft gradient, `danger`, `link`. On a board: `white`, `dim` |
| ChapterLine | Chapters of a subject as stations |
| Appear | Its content fades in and moves up, one part after another |
| PressScale | Gets a little smaller while pressed. Used by buttons, cards and chips |
| Shine | The light that moves over the main button once |
| Card, ProgressBar, Sheet, EmptyState | Used on all screens |

## Motion

- Start: the train drives past a city in 1 second and leaves the name behind it. Then the picture goes up like a curtain. A tap skips it
- Login: notes fly into the AI, a ring turns around it, and every 2.8 seconds the next feature card gets blue
- Home: after the curtain the train drives in and stops at the next chapter
- Parts of a screen fade in and move up one after another
- A light moves over the main button once when it appears
- The metro line in the header is drawn from left to right
- The tab color slides and its icon jumps up, buttons, cards and chips get smaller while pressed, flashcards turn
- Progress bars and the readiness ring fill up, the bars in Stats grow
- Small vibrations for buttons, tabs and finished work (`src/lib/haptics.js`)
- Motion is turned off when the phone has "Remove animations" on

## Dark mode

Dark is the look of a new install. A switch in Profile changes it. Cards and boxes become dark. Line colors stay the same. All night colors are in `darkColors` in `src/lib/theme.js`.

## Avoid

Glass and blur, thick borders around boxes, neon glow, more than one main button.

## Writing

Short, simple English. Buttons say what happens: "Save task", not "Submit". Errors say what to do: "No internet. Check your connection and try again."
