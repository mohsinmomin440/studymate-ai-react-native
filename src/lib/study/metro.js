// Positions on a metro line. A line is a list of [x, y] corners. No UI and no database here.

// Where each corner is on the line, from 0 (start) to 1 (end).
export function cornerSteps(corners) {
  const lengths = [0];
  for (let i = 1; i < corners.length; i += 1) {
    const [x1, y1] = corners[i - 1];
    const [x2, y2] = corners[i];
    lengths.push(lengths[i - 1] + Math.hypot(x2 - x1, y2 - y1));
  }
  return lengths.map((length) => length / lengths.at(-1));
}

// The point at a part of the line. 0.5 is the middle.
export function pointAt(corners, part) {
  const steps = cornerSteps(corners);
  const next = Math.max(1, steps.findIndex((step) => step >= part));
  const [x1, y1] = corners[next - 1];
  const [x2, y2] = corners[next];
  const share = (part - steps[next - 1]) / (steps[next] - steps[next - 1]);
  return [x1 + (x2 - x1) * share, y1 + (y2 - y1) * share];
}

// The corners from the start up to a part of the line, for drawing the finished piece.
export function cornersUntil(corners, part) {
  const steps = cornerSteps(corners);
  return [...corners.filter((_, index) => steps[index] < part), pointAt(corners, part)];
}

// The place of the first unfinished chapter: its number in the list, or the end of the line.
export function nextStop(chapters) {
  const index = chapters.findIndex((chapter) => !chapter.is_completed);
  return index === -1 ? chapters.length : index;
}

// True for a light color like yellow or the blue of the app. It needs dark text. hex is like "#ffbe0b".
export function isLightColor(hex) {
  const [red, green, blue] = [1, 3, 5].map((start) => parseInt(hex.slice(start, start + 2), 16));
  return red * 0.299 + green * 0.587 + blue * 0.114 > 130;
}

// A darker copy of a color, for the end of a gradient. amount 0.3 is 30% darker.
export function darker(hex, amount = 0.3) {
  const part = (start) =>
    Math.round(parseInt(hex.slice(start, start + 2), 16) * (1 - amount)).toString(16).padStart(2, '0');
  return `#${part(1)}${part(3)}${part(5)}`;
}
