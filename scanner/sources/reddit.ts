import type { RawContent } from "../types.js";

interface RedditPost {
  data: {
    title: string;
    selftext: string;
    permalink: string;
    author: string;
    score: number;
    num_comments: number;
    url: string;
  };
}

interface RedditListing {
  data: {
    children: RedditPost[];
  };
}

export async function fetchReddit(
  subreddits: string[],
  minScore: number
): Promise<RawContent[]> {
  console.log(
    `  Fetching from subreddits: ${subreddits.join(", ")} (min score: ${minScore})...`
  );
  const results: RawContent[] = [];

  for (const sub of subreddits) {
    try {
      await new Promise((r) => setTimeout(r, 1000)); // Reddit rate limits

      const searchUrl = `https://www.reddit.com/r/${sub}/search.json?q=claude+code+OR+CLAUDE.md+OR+claude+skills&restrict_sr=on&sort=relevance&t=year&limit=25`;

      const res = await fetch(searchUrl, {
        headers: {
          "User-Agent": "ClaudeCodeCoE/1.0 (Best practices scanner)",
        },
      });

      if (!res.ok) {
        console.warn(`  Reddit r/${sub} returned ${res.status}`);
        continue;
      }

      const data = (await res.json()) as RedditListing;
      const posts = data.data.children.filter(
        (p) =>
          p.data.score >= minScore &&
          p.data.selftext &&
          p.data.selftext.length > 100
      );

      for (const post of posts) {
        results.push({
          source: {
            type: "reddit",
            name: `r/${sub}`,
            url: `https://www.reddit.com${post.data.permalink}`,
            author: post.data.author,
          },
          text: `# ${post.data.title}\n\n${post.data.selftext}`,
          url: `https://www.reddit.com${post.data.permalink}`,
          fetchedAt: new Date().toISOString(),
        });
      }

      console.log(
        `  r/${sub}: ${posts.length} relevant posts from ${data.data.children.length} total`
      );
    } catch (err) {
      console.warn(`  Failed to fetch r/${sub}:`, err);
    }
  }

  return results;
}
