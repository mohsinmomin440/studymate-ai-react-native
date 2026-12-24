# UI Design: Metro Map

**Idea:** studying for an exam is a metro ride. A subject is a line, a chapter is a station, and the exam is the last station. The map on Home is not decoration. It shows real progress.

Screens: [Home](../design/v4/app/home.png), [Subject](../design/v4/app/subject.png), [Focus](../design/v4/app/focus.png). They were taken in a browser with sample data. Other images in `design/` are old ideas or mockups.

## Colors

| Name | Light | Used for |
|---|---|---|
| signal | `#DB1F2E` | Main button, open tab, stripe under the header. White text |
| board | `#11151C` | Black station board: headers, Today on Home, Focus |
| boardSoft | `#2A313D` | Buttons and lines on the board |
| led | `#FFD34D` | Times and countdowns on the board |
| sign | `#11151C` | Selected chip, tick, student's chat message |
| highlight | `#FFF0C2` | AI summary and tips |
| map, water | `#EEF1F5`, `#CFE3F5` | Metro map |
| ink | `#11151C` | Main text |
| muted | `#5A6270` | Small text |
| sheet, soft | `#FFFFFF`, `#EEF1F5` | Screen and boxes |

The full list is in `src/lib/theme.js`. Line colors are the subject colors in `src/lib/subjectLook.js`. The first four are red, blue, green and yellow.

## Font: Overpass

Overpass is based on the letters of road signs, so it fits the station boards.

| Style | Size | Weight |
|---|---|---|
| Title | 30 | 800 |
| Heading | 21 | 800 |
| Button | 17 | 800 |
| Body | 16 | 400 or 600 |
| Small | 14 | 400 |

## Sizes

- Screen side space: 20
- Gaps: 4, 8, 12, 16, 24
- Corners: sheet 20, card 12, buttons, chips and inputs 10
- Tab bar: 64 high, floats 12 above the bottom
- Smallest tap area: about 48 × 48. "Start" on a chapter is 44 high and its edit button is 40 wide

## Layout

1. Every screen has a black board header with a red stripe. A subject uses its line color.
2. Home and Login are white on top, with the map below.
3. One red button for the most important action.
4. The tab bar floats over the five tab screens. The open tab is red and shows its name. The bar hides while the keyboard is open.

## Components

| Component | Note |
|---|---|
| Screen | Header and content. `tab` keeps room for the tab bar, `color` gives a line color |
| TabBar | The floating bottom navigation |
| Button | `primary` red, `dark` black, `plain` light grey, `danger`, `link`. On a board: `white`, `dim` |
| BoardButton | Square icon button on a header or board |
| MetroMap | The next exam's subject and up to 3 other subjects |
| ChapterLine | Chapters of a subject as stations |
| BoardTask | Task row on the black board of Home |
| Train | Timer of Focus |
| ProgressBar | A short line with a station at the end |
| Sheet | Opens from the bottom for add and edit forms |
| EmptyState | One line and one button |

## Motion

- Finishing a chapter moves the marker to the next station
- The tunnel lamps move while the focus timer runs
- Motion is turned off when the phone has "Remove animations" on

## Dark mode

A switch in Profile. The map, screens and boxes become dark, and the line colors stay the same. All night colors are in `darkColors` in `src/lib/theme.js`.

## Avoid

Glass and blur, thick borders around boxes, neon glow, purple gradients, more than one main button.

## Writing

Short, simple English. Buttons say what happens: "Save task", not "Submit". Errors say what to do: "No internet. Check your connection and try again."
