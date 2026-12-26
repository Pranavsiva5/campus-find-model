import { zoneOf } from "./campus.js";

export const CATEGORIES = ["Electronics", "Keys", "Bags", "ID/Cards", "Accessories", "Books/Notes", "Clothing", "Other"];
export const COLORS = ["Black", "White", "Blue", "Red", "Green", "Silver", "Grey", "Brown", "Yellow", "Other"];

const STOP = new Set(["a", "an", "the", "with", "and", "of", "in", "on", "my", "is", "it", "to", "for", "has", "have", "small", "large"]);

const words = (s) =>
  new Set(
    (s || "")
      .toLowerCase()
      .split(/[^a-z0-9]+/)
      .filter((w) => w.length > 2 && !STOP.has(w))
  );

// Score (0-100) of how well a lost/found pair looks alike.
export function scorePair(a, b) {
  let s = 0;
  if (a.category && a.category === b.category) s += 30;
  if (a.color && a.color === b.color) s += 20;

  const wa = words(a.title + " " + a.description);
  const wb = words(b.title + " " + b.description);
  if (wa.size && wb.size) {
    let shared = 0;
    wa.forEach((w) => wb.has(w) && shared++);
    s += Math.min(30, (shared / Math.min(wa.size, wb.size)) * 40);
  }

  const za = zoneOf(a.location);
  const zb = zoneOf(b.location);
  if (za && za === zb) s += 10;

  if (a.date && b.date) {
    const d = Math.abs(new Date(a.date) - new Date(b.date)) / 864e5;
    s += d <= 1 ? 10 : d <= 3 ? 7 : d <= 7 ? 4 : 0;
  }
  return Math.round(Math.min(100, s));
}

// Returns [{ item, score }] from `pool`, best first, with score >= min.
export function findMatches(item, pool, min = 40) {
  return pool
    .map((p) => ({ item: p, score: scorePair(item, p) }))
    .filter((m) => m.score >= min)
    .sort((x, y) => y.score - x.score)
    .slice(0, 5);
}
