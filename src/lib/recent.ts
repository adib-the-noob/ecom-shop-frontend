/** What someone searched for before, with the photo of the first product it found. Only kept in their browser. */
export type Recent = { search: string; image: string | null };

const KEY = "recent_searches";
const MAX = 8;

/** The newest first, each search once. */
export const withRecent = (list: Recent[], entry: Recent) =>
  [entry, ...list.filter(({ search }) => search.toLowerCase() !== entry.search.toLowerCase())].slice(0, MAX);

export function parseRecent(text: string | null): Recent[] {
  try {
    const list = JSON.parse(text ?? "[]");
    return list.filter(
      (entry: Recent) => typeof entry?.search === "string" && (entry.image === null || typeof entry.image === "string"),
    );
  } catch {
    return [];
  }
}

// A browser can refuse storage. Then there are just no recent searches.
export function readRecent() {
  try {
    return parseRecent(localStorage.getItem(KEY));
  } catch {
    return [];
  }
}

export function writeRecent(list: Recent[]) {
  try {
    localStorage.setItem(KEY, JSON.stringify(list));
  } catch {}
}
