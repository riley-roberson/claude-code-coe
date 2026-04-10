import type { BestPracticeCategory } from "../../src/lib/types.js";
import type { ExtractedEntry, CategorizedEntry } from "../types.js";

// Category keyword dictionaries with weights
const categoryKeywords: Record<BestPracticeCategory, [string, number][]> = {
  skills: [
    ["skill", 10],
    ["slash command", 8],
    ["frontmatter", 6],
    ["allowed-tools", 7],
    ["/command", 5],
    ["$ARGUMENTS", 8],
    ["skill file", 10],
    [".md skill", 8],
  ],
  tools: [
    ["bash tool", 8],
    ["read tool", 8],
    ["write tool", 8],
    ["edit tool", 8],
    ["grep tool", 8],
    ["glob tool", 8],
    ["task tool", 8],
    ["web search", 6],
    ["web fetch", 6],
    ["mcp server", 7],
    ["tool use", 6],
    ["tool call", 6],
  ],
  "context-files": [
    ["claude.md", 10],
    ["CLAUDE.md", 10],
    ["context file", 8],
    ["settings.json", 7],
    ["@import", 6],
    ["@-import", 6],
    ["hooks", 5],
    ["configuration", 5],
    ["memory", 5],
    ["AGENTS.md", 6],
  ],
  workflows: [
    ["workflow", 8],
    ["git commit", 6],
    ["pull request", 6],
    ["plan mode", 8],
    ["pre-commit", 6],
    ["ci/cd", 6],
    ["deploy", 5],
    ["review", 5],
    ["headless", 6],
    ["background task", 6],
  ],
  tips: [
    ["tip", 6],
    ["trick", 5],
    ["hint", 5],
    ["prompt", 5],
    ["context window", 6],
    ["/compact", 7],
    ["screenshot", 5],
    ["session", 4],
    ["debug", 4],
    ["explain", 4],
  ],
};

function scoreCategory(
  text: string,
  keywords: [string, number][]
): number {
  const lower = text.toLowerCase();
  let score = 0;
  for (const [keyword, weight] of keywords) {
    if (lower.includes(keyword.toLowerCase())) {
      score += weight;
    }
  }
  return score;
}

export function categorize(entries: ExtractedEntry[]): CategorizedEntry[] {
  const result: CategorizedEntry[] = [];

  for (const entry of entries) {
    const fullText = `${entry.title} ${entry.description} ${entry.body}`;

    let bestCategory: BestPracticeCategory = "tips";
    let bestScore = 0;

    for (const [category, keywords] of Object.entries(categoryKeywords) as [
      BestPracticeCategory,
      [string, number][]
    ][]) {
      const score = scoreCategory(fullText, keywords);
      if (score > bestScore) {
        bestScore = score;
        bestCategory = category;
      }
    }

    result.push({
      ...entry,
      category: bestCategory,
    });
  }

  console.log(`  Categorized ${result.length} entries`);
  const counts: Record<string, number> = {};
  for (const r of result) {
    counts[r.category] = (counts[r.category] || 0) + 1;
  }
  for (const [cat, count] of Object.entries(counts)) {
    console.log(`    ${cat}: ${count}`);
  }

  return result;
}
