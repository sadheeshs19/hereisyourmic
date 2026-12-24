export type Sheet =
  | { name: 'paywall'; from?: 'themes' | 'reminders' | 'dhikr' | 'timetable' | 'welcome' }
  | { name: 'place' }
  | { name: 'method' }
  | { name: 'offsets' }
  | { name: 'timetable' }
  | { name: 'history' }
  | { name: 'about' }
  | { name: 'saved' };
export type Open = (s: Sheet) => void;
