// The same "today" for all tests: 30 Dec 2026, 3 PM.
export const now = new Date(2026, 11, 30, 15, 0);

export const at = (month, day, hour = 10, year = 2026) => new Date(year, month - 1, day, hour);
