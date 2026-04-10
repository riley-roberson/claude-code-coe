import TurndownService from "turndown";
import type { RawContent } from "../types.js";

const turndown = new TurndownService({
  headingStyle: "atx",
  codeBlockStyle: "fenced",
});

export async function fetchAnthropicDocs(
  llmsTxtUrl: string
): Promise<RawContent[]> {
  console.log("  Fetching Anthropic docs index...");
  const results: RawContent[] = [];

  try {
    const res = await fetch(llmsTxtUrl);
    if (!res.ok) {
      console.warn(`  Failed to fetch llms.txt: ${res.status}`);
      return results;
    }

    const text = await res.text();

    // Extract URLs from llms.txt - format is typically "- [title](url): description"
    const urlRegex = /https?:\/\/docs\.anthropic\.com[^\s)>]+/g;
    const urls = [...new Set(text.match(urlRegex) || [])];

    // Filter for Claude Code related pages
    const claudeCodeUrls = urls.filter(
      (u) =>
        u.includes("claude-code") ||
        u.includes("claude-md") ||
        u.includes("skills") ||
        u.includes("hooks") ||
        u.includes("mcp")
    );

    console.log(
      `  Found ${claudeCodeUrls.length} Claude Code related pages from ${urls.length} total`
    );

    // Fetch each page (with rate limiting)
    for (const url of claudeCodeUrls.slice(0, 10)) {
      try {
        await new Promise((r) => setTimeout(r, 500));
        const pageRes = await fetch(url);
        if (!pageRes.ok) continue;

        const html = await pageRes.text();
        const markdown = turndown.turndown(html);

        results.push({
          source: {
            type: "anthropic-docs",
            name: "Anthropic Docs",
            url,
          },
          text: markdown,
          url,
          fetchedAt: new Date().toISOString(),
        });

        console.log(`  Fetched: ${url}`);
      } catch (err) {
        console.warn(`  Failed to fetch ${url}:`, err);
      }
    }
  } catch (err) {
    console.warn("  Failed to fetch Anthropic docs:", err);
  }

  return results;
}
