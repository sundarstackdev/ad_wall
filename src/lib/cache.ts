type Entry = { at: number; value: unknown };

const g = globalThis as unknown as { __memo?: Map<string, Entry>; __flight?: Map<string, Promise<unknown>>; __memoGen?: number };
const store = (g.__memo ??= new Map<string, Entry>());
const flight = (g.__flight ??= new Map<string, Promise<unknown>>());

const STALE_FACTOR = 10;

function refresh<T>(key: string, load: () => Promise<T>): Promise<T> {
  if (store.size > 400) store.clear();
  const generation = g.__memoGen ?? 0;
  const promise = load()
    .then((value) => {
      if ((g.__memoGen ?? 0) === generation) store.set(key, { at: Date.now(), value });
      return value;
    })
    .finally(() => flight.delete(key));
  flight.set(key, promise);
  return promise;
}

/**
 * Tiny in-memory TTL cache for read-mostly catalog data (categories, locations, settings...).
 * Concurrent callers share one in-flight load. Admin changes call bustCache() so edits show up straight away.
 */
export async function cached<T>(key: string, ttlMs: number, load: () => Promise<T>): Promise<T> {
  const hit = store.get(key);
  const age = hit ? Date.now() - hit.at : Infinity;
  if (hit && age < ttlMs) return hit.value as T;
  const pending = flight.get(key);
  // Stale-while-revalidate: an entry that just expired is still served at once while a fresh copy loads in the
  // background, so no visitor waits on the database every time a cache entry runs out.
  if (hit && age < ttlMs * STALE_FACTOR) {
    if (!pending) refresh(key, load).catch(() => {});
    return hit.value as T;
  }
  if (pending) return pending as Promise<T>;
  return refresh(key, load);
}

export function bustCache() {
  g.__memoGen = (g.__memoGen ?? 0) + 1;
  store.clear();
}
