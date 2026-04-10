import type { CategorizedEntry } from "../types.js";

// Tokenize text into words
function tokenize(text: string): Set<string> {
  return new Set(
    text
      .toLowerCase()
      .replace(/[^a-z0-9\s]/g, " ")
      .split(/\s+/)
      .filter((w) => w.length > 2)
  );
}

// Jaccard similarity between two sets
function jaccardSimilarity(a: Set<string>, b: Set<string>): number {
  const intersection = new Set([...a].filter((x) => b.has(x)));
  const union = new Set([...a, ...b]);
  if (union.size === 0) return 0;
  return intersection.size / union.size;
}

export function deduplicate(
  entries: CategorizedEntry[],
  threshold: number = 0.8
): CategorizedEntry[] {
  const tokenized = entries.map((entry) => ({
    entry,
    tokens: tokenize(`${entry.title} ${entry.description} ${entry.body}`),
  }));

  const kept: CategorizedEntry[] = [];
  const merged = new Set<number>();

  for (let i = 0; i < tokenized.length; i++) {
    if (merged.has(i)) continue;

    let best = tokenized[i].entry;

    for (let j = i + 1; j < tokenized.length; j++) {
      if (merged.has(j)) continue;

      const similarity = jaccardSimilarity(
        tokenized[i].tokens,
        tokenized[j].tokens
      );

      if (similarity >= threshold) {
        // Keep the one with higher relevance score
        if (tokenized[j].entry.relevanceScore > best.relevanceScore) {
          best = tokenized[j].entry;
        }
        merged.add(j);
      }
    }

    kept.push(best);
  }

  const removed = entries.length - kept.length;
  if (removed > 0) {
    console.log(
      `  Deduplicated: ${entries.length} -> ${kept.length} (merged ${removed} similar entries)`
    );
  } else {
    console.log(`  Deduplication: no duplicates found in ${entries.length} entries`);
  }

  return kept;
}
