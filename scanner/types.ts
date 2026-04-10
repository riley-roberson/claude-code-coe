// Scanner-specific types that extend the shared types

import type { BestPracticeCategory, BestPracticeSource, LintCheckType, LintSeverity, LintTarget } from "../src/lib/types.js";

export interface RawContent {
  source: BestPracticeSource;
  text: string;
  url?: string;
  fetchedAt: string;
}

export interface ExtractedEntry {
  title: string;
  description: string;
  body: string;
  tags: string[];
  source: BestPracticeSource;
  relevanceScore: number;
}

export interface CategorizedEntry extends ExtractedEntry {
  category: BestPracticeCategory;
}

export interface RuleTemplate {
  id: string;
  pattern: RegExp;
  checkType: LintCheckType;
  targets: LintTarget[];
  severity: LintSeverity;
  paramsFn: (match: RegExpMatchArray, entryText: string) => Record<string, unknown>;
  suggestionFn: (match: RegExpMatchArray) => string;
  nameFn: (match: RegExpMatchArray) => string;
  descriptionFn: (match: RegExpMatchArray) => string;
}

export interface ScannerConfig {
  sources: {
    anthropicDocs: { enabled: boolean; llmsTxtUrl: string };
    github: { enabled: boolean; owner: string; repo: string };
    communityBlogs: { enabled: boolean; urls: string[] };
    reddit: { enabled: boolean; subreddits: string[]; minScore: number };
    discord: { enabled: boolean; messageUrls: string[] };
  };
  deduplication: { similarityThreshold: number };
  dryRun: boolean;
}

export interface PipelineResult {
  newPractices: number;
  updatedPractices: number;
  newRules: number;
  totalPractices: number;
  totalRules: number;
  sourceStats: Record<string, { fetched: number; extracted: number }>;
}
