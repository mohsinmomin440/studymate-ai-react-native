# UI Design: Metro Express

**Idea:** studying for an exam is a metro ride. A subject is a line, a chapter is a station, and the exam is the last station. The train on Home is not decoration. Its place shows real progress.

Screens: [Start](../design/v5/app/start.png), [Home](../design/v5/app/home.png), [Home, dark](../design/v5/app/home-dark.png), [Readiness](../design/v5/app/readiness.png), [Subject](../design/v5/app/subject.png), [Focus](../design/v5/app/focus.png), [Stats](../design/v5/app/stats.png). They were taken in a browser with sample data. Other images in `design/` are old ideas or mockups.

## Colors

| Name | Light | Used for |
|---|---|---|
| signalGradient | `#E02F26` to `#B80F3A` | Main button, open tab, profile pass. White text |
| signal | `#DB1F2E` | Progress, readiness ring |
| boardGradient | `#2A3358` to `#141929` | Headers, Today on Home, Focus, dark button |
| skyGradient | Night blue, plum, red, orange | Sky on Home, Login and the start |
| led | `#FFD34D` | Times and countdowns on the board |
| highlight | `#FFF0C2` | AI summary and tips |
| heat | Light to dark red | Study heatmap, less to more |
| page, card | `#F1F3F8`, `#FFFFFF` | Screen and the cards on it |
| sheet | `#FFFFFF` | Bottom sheets |
| ink, muted | `#11151C`, `#5A6270` | Main and small text |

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

1. Home and Login: evening sky, city and train on top. The next card lies a little over the bridge.
2. Other screens: a gradient header with round corners and a metro line in it. A subject uses its line color.
3. Content is in white cards on a light page.
4. One red gradient button for the most important action.
5. The tab bar floats over the five tab screens. The bar hides while the keyboard is open.

## Components

| Component | Note |
|---|---|
| StartScreen | The start of the app: a train leaves the name behind it |
| CityRide | Train on a bridge. Each chapter is a lamp, the clock is the exam |
| SideTrain, Train | The train from the side, and from the front with the Focus time |
| MetroMap | On Subjects: the next exam's subject and up to 3 others |
| TicketCard | On Home: readiness score and the best next step |
| Gauge, ReadinessSheet | The score in a ring, and why it is that number |
| Heatmap | Study time of the last 12 weeks |
| Header, Screen | Header, and header with content. `color` gives a line color |
| TabBar | The floating bottom navigation |
| Button | `primary` red, `dark` blue, `plain` white, `danger`, `link`. On a board: `white`, `dim` |
| ChapterLine | Chapters of a subject as stations |
| Card, ProgressBar, Sheet, EmptyState | Used on all screens |

## Motion

- Start: the train drives past in about 2 seconds. A tap skips it
- Home: the train drives in and stops at the next chapter
- The tab color slides, buttons get smaller while pressed, flashcards turn
- Progress bars and the readiness ring fill up
- Small vibrations for buttons, tabs and finished work (`src/lib/haptics.js`)
- Motion is turned off when the phone has "Remove animations" on

## Dark mode

A switch in Profile. The sky becomes night, and cards and boxes become dark. Line colors stay the same. All night colors are in `darkColors` in `src/lib/theme.js`.

## Avoid

Glass and blur, thick borders around boxes, neon glow, more than one main button.

## Writing

Short, simple English. Buttons say what happens: "Save task", not "Submit". Errors say what to do: "No internet. Check your connection and try again."
