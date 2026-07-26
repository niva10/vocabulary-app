/**
 * Returns a new array in random order (Fisher-Yates).
 *
 * Deliberately not `[...items].sort(() => Math.random() - 0.5)`: that idiom is
 * measurably biased, because a comparator that answers inconsistently breaks
 * the sort algorithm's assumptions. Fisher-Yates gives a uniform permutation.
 */
export function shuffle<T>(items: readonly T[]): T[] {
  const result = [...items];

  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }

  return result;
}
