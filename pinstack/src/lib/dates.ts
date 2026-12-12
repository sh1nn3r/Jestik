import type { Day } from "./types";

const MS_PER_DAY = 86_400_000;

export const toDay = (d: Date): Day => d.toISOString().slice(0, 10);
export const parseDay = (d: Day): Date => new Date(`${d}T00:00:00Z`);
export const addDays = (d: Day, n: number): Day => toDay(new Date(parseDay(d).getTime() + n * MS_PER_DAY));
export const daysBetween = (a: Day, b: Day): number =>
  Math.round((parseDay(b).getTime() - parseDay(a).getTime()) / MS_PER_DAY);

/** Every day from `start` to `end`, inclusive. */
export function dayRange(start: Day, end: Day): Day[] {
  const out: Day[] = [];
  for (let d = start; d <= end; d = addDays(d, 1)) out.push(d);
  return out;
}
