/**
 * Lumo's mood - deliberately just 3 states, derived from the streak the
 * person already has (no separate mood-tracking system to keep in sync).
 */
export type LumoMood = "sleepy" | "steady" | "on-fire";

export function getLumoMood(streakDays: number): LumoMood {
  if (streakDays <= 0) return "sleepy";
  if (streakDays < 7) return "steady";
  return "on-fire";
}

export const lumoMoodCopy: Record<
  LumoMood,
  { label: string; message: string }
> = {
  sleepy: {
    label: "Sleepy",
    message:
      "Lumo's been waiting for you. One quick session today and it'll perk right up.",
  },
  steady: {
    label: "Steady",
    message:
      "Lumo's in a good rhythm with you. Keep the streak going and it'll only get brighter.",
  },
  "on-fire": {
    label: "On fire",
    message:
      "Lumo's glowing - that's a real streak you've built. Don't stop now.",
  },
};
