// Helpers for notes. No UI and no database here.

// "Unit 3 Notes.pdf" becomes "Unit 3 Notes"
export function titleFromFile(fileName) {
  return fileName.replace(/\.pdf$/i, '').trim().slice(0, 200) || 'PDF notes';
}
