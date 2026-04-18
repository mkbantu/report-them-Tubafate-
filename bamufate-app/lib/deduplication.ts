/**
 * Scammer deduplication logic.
 * Step 1: exact match on contact info (phone / handle)
 * Step 2: name similarity using trigram-like coefficient
 * If similarity >= 0.7 → link to existing scammer profile.
 */

/** Simple bigram similarity (Dice coefficient) — approximates pg_trgm */
export function similarity(a: string, b: string): number {
  if (!a || !b) return 0;
  const normalize = (s: string) => s.toLowerCase().replace(/\s+/g, " ").trim();
  const na = normalize(a);
  const nb = normalize(b);
  if (na === nb) return 1;

  const bigrams = (s: string): Set<string> => {
    const set = new Set<string>();
    for (let i = 0; i < s.length - 1; i++) set.add(s.slice(i, i + 2));
    return set;
  };

  const ba = bigrams(na);
  const bb = bigrams(nb);
  if (ba.size === 0 || bb.size === 0) return 0;

  let intersection = 0;
  ba.forEach(bg => { if (bb.has(bg)) intersection++; });
  return (2 * intersection) / (ba.size + bb.size);
}

export const SIMILARITY_THRESHOLD = 0.7;

export function isSameScammer(
  nameA: string,
  contactA: string,
  nameB: string,
  contactB: string
): boolean {
  // Exact contact match
  if (contactA && contactB && contactA.trim() === contactB.trim()) return true;
  // Fuzzy name match
  return similarity(nameA, nameB) >= SIMILARITY_THRESHOLD;
}
