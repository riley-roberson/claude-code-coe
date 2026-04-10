import { Readability } from "@mozilla/readability";
import { parseHTML } from "linkedom";
import TurndownService from "turndown";
import type { RawContent } from "../types.js";

const turndown = new TurndownService({
  headingStyle: "atx",
  codeBlockStyle: "fenced",
});

export async function fetchCommunityBlogs(
  urls: string[]
): Promise<RawContent[]> {
  console.log(`  Fetching ${urls.length} community blog posts...`);
  const results: RawContent[] = [];

  for (const url of urls) {
    try {
      await new Promise((r) => setTimeout(r, 500));

      const res = await fetch(url, {
        headers: {
          "User-Agent":
            "ClaudeCodeCoE/1.0 (Best practices scanner; educational)",
        },
      });
      if (!res.ok) {
        console.warn(`  Failed to fetch ${url}: ${res.status}`);
        continue;
      }

      const html = await res.text();
      const { document } = parseHTML(html);

      const article = new Readability(document as unknown as Document).parse();
      if (!article || !article.textContent || article.textContent.length < 200) {
        console.warn(`  No meaningful content extracted from ${url}`);
        continue;
      }

      const markdown = turndown.turndown(article.content || "");

      results.push({
        source: {
          type: "blog",
          name: article.title || "Blog Post",
          url,
          author: article.byline || undefined,
        },
        text: `# ${article.title}\n\n${markdown}`,
        url,
        fetchedAt: new Date().toISOString(),
      });

      console.log(`  Fetched: ${article.title || url}`);
    } catch (err) {
      console.warn(`  Failed to fetch blog ${url}:`, err);
    }
  }

  return results;
}
