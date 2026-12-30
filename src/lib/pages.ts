export type ApiPage<T> = { count: number; next: string | null; results: T[] };

/** The page number in an address, 1 when it is missing or makes no sense. */
export const pageNumber = (value: unknown) => Math.max(1, Math.trunc(Number(value)) || 1);
