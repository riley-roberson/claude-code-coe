import { Octokit } from "@octokit/rest";
import type { RawContent } from "../types.js";

export async function fetchGitHubRepo(
  owner: string,
  repo: string
): Promise<RawContent[]> {
  console.log(`  Fetching GitHub data for ${owner}/${repo}...`);
  const results: RawContent[] = [];
  const token = process.env.GITHUB_TOKEN;

  const octokit = new Octokit({ auth: token });

  // Fetch releases
  try {
    const { data: releases } = await octokit.repos.listReleases({
      owner,
      repo,
      per_page: 10,
    });

    for (const release of releases) {
      if (!release.body) continue;
      results.push({
        source: {
          type: "github",
          name: `GitHub Release ${release.tag_name}`,
          url: release.html_url,
          author: release.author?.login,
        },
        text: `# Release ${release.tag_name}\n\n${release.body}`,
        url: release.html_url,
        fetchedAt: new Date().toISOString(),
      });
    }
    console.log(`  Fetched ${releases.length} releases`);
  } catch (err) {
    console.warn("  Failed to fetch releases:", err);
  }

  // Fetch recent discussions (via issues with label "discussion" or just recent issues)
  try {
    const { data: issues } = await octokit.issues.listForRepo({
      owner,
      repo,
      state: "all",
      sort: "created",
      direction: "desc",
      per_page: 20,
    });

    const useful = issues.filter(
      (i) =>
        i.body &&
        i.body.length > 100 &&
        (i.labels as Array<{ name?: string }>).some(
          (l) =>
            typeof l === "object" &&
            l.name &&
            ["best-practice", "documentation", "enhancement", "tip"].includes(
              l.name
            )
        )
    );

    for (const issue of useful) {
      results.push({
        source: {
          type: "github",
          name: `GitHub Issue #${issue.number}`,
          url: issue.html_url,
          author: issue.user?.login,
        },
        text: `# ${issue.title}\n\n${issue.body}`,
        url: issue.html_url,
        fetchedAt: new Date().toISOString(),
      });
    }
    console.log(`  Fetched ${useful.length} relevant issues from ${issues.length} total`);
  } catch (err) {
    console.warn("  Failed to fetch issues:", err);
  }

  // Fetch discussions via GraphQL if token available
  if (token) {
    try {
      const { graphql } = await import("@octokit/graphql");
      const graphqlWithAuth = graphql.defaults({
        headers: { authorization: `token ${token}` },
      });

      const query = `
        query($owner: String!, $repo: String!) {
          repository(owner: $owner, name: $repo) {
            discussions(first: 20, orderBy: {field: CREATED_AT, direction: DESC}) {
              nodes {
                title
                body
                url
                author { login }
                upvoteCount
              }
            }
          }
        }
      `;

      const response = await graphqlWithAuth<{
        repository: {
          discussions: {
            nodes: Array<{
              title: string;
              body: string;
              url: string;
              author: { login: string } | null;
              upvoteCount: number;
            }>;
          };
        };
      }>(query, { owner, repo });

      const discussions =
        response.repository?.discussions?.nodes?.filter(
          (d) => d.body && d.body.length > 100 && d.upvoteCount >= 3
        ) || [];

      for (const disc of discussions) {
        results.push({
          source: {
            type: "github",
            name: "GitHub Discussion",
            url: disc.url,
            author: disc.author?.login,
          },
          text: `# ${disc.title}\n\n${disc.body}`,
          url: disc.url,
          fetchedAt: new Date().toISOString(),
        });
      }
      console.log(`  Fetched ${discussions.length} discussions`);
    } catch (err) {
      console.warn("  Failed to fetch discussions (GraphQL):", err);
    }
  }

  return results;
}
