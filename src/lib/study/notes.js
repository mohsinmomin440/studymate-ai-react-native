// Helpers for notes. No UI and no database here.

// "Unit 3 Notes.pdf" becomes "Unit 3 Notes"
export function titleFromFile(fileName) {
  return fileName.replace(/\.pdf$/i, '').trim().slice(0, 200) || 'PDF notes';
}

// Cuts a text into parts for the voice of the phone, because Android reads only about 4000 letters
// at once. It cuts after a sentence, or at a space when a sentence is too long.
export function speechParts(text, most = 1000) {
  const parts = [];
  let rest = text.trim();
  while (rest.length > most) {
    const start = rest.slice(0, most);
    const sentence = Math.max(start.lastIndexOf('. '), start.lastIndexOf('\n'));
    const space = start.lastIndexOf(' ');
    let end = most;
    if (sentence > 0) end = sentence + 1;
    else if (space > 0) end = space;
    parts.push(rest.slice(0, end).trim());
    rest = rest.slice(end).trim();
  }
  if (rest) parts.push(rest);
  return parts;
}
