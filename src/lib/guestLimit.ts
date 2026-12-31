const HOUR = 3_600_000;
const PER_VISITOR = 5;
const PER_SERVER = 40;

/** Start times of paid runs in the last hour, by visitor. Kept in memory, so each server counts on its own. */
const runs = new Map<string, number[]>();

/** Takes one paid run for a visitor. False when they, or this server, have used the hour's share. */
export function takeGuestRun(visitor: string, now = Date.now()): boolean {
  let total = 0;
  for (const [key, times] of runs) {
    const recent = times.filter((t) => now - t < HOUR);
    if (recent.length) runs.set(key, recent);
    else runs.delete(key);
    total += recent.length;
  }
  const mine = runs.get(visitor) ?? [];
  if (mine.length >= PER_VISITOR || total >= PER_SERVER) return false;
  runs.set(visitor, [...mine, now]);
  return true;
}
