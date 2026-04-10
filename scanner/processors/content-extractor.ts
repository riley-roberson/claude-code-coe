import type { RawContent, ExtractedEntry } from "../types.js";

// Patterns that indicate a best practice recommendation
const imperativePatterns = [
  /\b(always|never|avoid|prefer|use|ensure|make sure|don't|do not|should|must|recommended?)\b/i,
];

// Split text into sections by headings
function splitByHeadings(text: string): string[] {
  const sections = text.split(/^#{1,3}\s+/m).filter((s) => s.trim().length > 50);
  return sections;
}

// Extract imperative/recommendation sentences from a section
function extractRecommendations(text: string): string[] {
  const sentences = text.split(/[.!]\s+/).filter((s) => s.length > 20);
  return sentences.filter((s) =>
    imperativePatterns.some((p) => p.test(s))
  );
}

// Score relevance based on keyword density
function scoreRelevance(text: string): number {
  const keywords = [
    "claude",
    "claude.md",
    "skill",
    "context",
    "prompt",
    "hook",
    "mcp",
    "tool",
    "best practice",
    "tip",
    "workflow",
    "configuration",
    "settings",
    "convention",
  ];

  const lower = text.toLowerCase();
  let score = 40; // base score

  for (const kw of keywords) {
    const count = (lower.match(new RegExp(kw, "gi")) || []).length;
    score += Math.min(count * 5, 15); // cap per keyword
  }

  return Math.min(score, 100);
}

// Generate a title from the first meaningful line
function generateTitle(text: string): string {
  const firstLine = text.split("\n").find((l) => l.trim().length > 10);
  if (!firstLine) return "Untitled Practice";

  let title = firstLine.replace(/^#+\s*/, "").trim();
  if (title.length > 80) {
    title = title.substring(0, 77) + "...";
  }
  return title;
}

// Generate tags from content
function extractTags(text: string): string[] {
  const tagPatterns: [RegExp, string][] = [
    [/claude\.md/i, "CLAUDE.md"],
    [/skill/i, "skills"],
    [/hook/i, "hooks"],
    [/mcp/i, "mcp"],
    [/frontmatter/i, "frontmatter"],
    [/settings\.json/i, "settings"],
    [/permission/i, "permissions"],
    [/git\b/i, "git"],
    [/test/i, "testing"],
    [/security/i, "security"],
    [/import|@\w/i, "imports"],
    [/workflow/i, "workflow"],
    [/prompt/i, "prompting"],
    [/tool/i, "tools"],
  ];

  const tags: string[] = [];
  for (const [pattern, tag] of tagPatterns) {
    if (pattern.test(text) && !tags.includes(tag)) {
      tags.push(tag);
    }
  }

  return tags.slice(0, 6);
}

export function extractContent(rawContents: RawContent[]): ExtractedEntry[] {
  const entries: ExtractedEntry[] = [];

  for (const raw of rawContents) {
    const sections = splitByHeadings(raw.text);

    for (const section of sections) {
      const recommendations = extractRecommendations(section);
      if (recommendations.length === 0) continue;

      const title = generateTitle(section);
      const description =
        recommendations[0].length > 200
          ? recommendations[0].substring(0, 197) + "..."
          : recommendations[0];

      const relevance = scoreRelevance(section);
      if (relevance < 30) continue;

      entries.push({
        title,
        description: description.trim(),
        body: section.trim(),
        tags: extractTags(section),
        source: raw.source,
        relevanceScore: relevance,
      });
    }
  }

  console.log(
    `  Extracted ${entries.length} entries from ${rawContents.length} raw sources`
  );
  return entries;
}
