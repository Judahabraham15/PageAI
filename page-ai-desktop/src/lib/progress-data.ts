// --- Streaks --------------------------------------------------------------

export const streakDays = ["S", "M", "T", "W", "T", "F", "S"];
// 4 weeks x 7 days, true = studied
export const streakHistory: boolean[][] = [
  [true, true, true, true, true, false, true],
  [true, true, false, true, true, true, true],
  [false, true, true, true, true, true, true],
  [true, true, true, true, true, true, true],
];

export const streakStats = {
  current: 9,
  longest: 21,
  totalActiveDays: 96,
};
