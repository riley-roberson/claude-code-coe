import type { ScannerConfig } from "./types.js";

export const defaultConfig: ScannerConfig = {
  sources: {
    anthropicDocs: {
      enabled: true,
      llmsTxtUrl: "https://docs.anthropic.com/llms.txt",
    },
    github: {
      enabled: true,
      owner: "anthropics",
      repo: "claude-code",
    },
    communityBlogs: {
      enabled: true,
      urls: [
        "https://www.anthropic.com/engineering/claude-code-best-practices",
        "https://simonwillison.net/tags/claude-code/",
        "https://harper.blog/2025/02/16/my-llm-codegen-workflow-atm/",
      ],
    },
    reddit: {
      enabled: true,
      subreddits: ["ClaudeAI", "ChatGPTCoding"],
      minScore: 10,
    },
    discord: {
      enabled: false,
      messageUrls: [],
    },
  },
  deduplication: {
    similarityThreshold: 0.8,
  },
  dryRun: false,
};
