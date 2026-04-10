// ─── Best Practice Types ───

export type BestPracticeCategory =
  | "skills"
  | "tools"
  | "context-files"
  | "workflows"
  | "tips";

export interface BestPracticeSource {
  type: "anthropic-docs" | "github" | "blog" | "reddit" | "discord" | "manual";
  url?: string;
  name: string;
  author?: string;
}

export interface BestPracticeEntry {
  id: string;
  title: string;
  description: string;
  body: string; // markdown
  category: BestPracticeCategory;
  tags: string[];
  source: BestPracticeSource;
  dateAdded: string; // ISO date
  dateLastVerified: string; // ISO date
  relevanceScore: number; // 0-100
}

// ─── Lint Rule Types ───

export type LintTarget =
  | "claude-md"
  | "skill-md"
  | "settings-json"
  | "hooks-config"
  | "any";

export type LintSeverity = "error" | "warning" | "info";

export type LintCheckType =
  | "max-line-count"
  | "min-line-count"
  | "section-present"
  | "section-absent"
  | "pattern-present"
  | "pattern-absent"
  | "frontmatter-field"
  | "frontmatter-field-absent"
  | "json-field-present"
  | "json-field-value"
  | "json-field-absent"
  | "no-code-blocks"
  | "uses-imports"
  | "custom-regex";

export interface LintRule {
  id: string;
  name: string;
  description: string;
  targets: LintTarget[];
  severity: LintSeverity;
  checkType: LintCheckType;
  params: Record<string, unknown>;
  suggestion: string;
  example?: string;
  derivedFrom?: string; // links to practice entry id
  enabled: boolean;
}

// ─── Lint Report Types ───

export interface LintIssue {
  ruleId: string;
  ruleName: string;
  severity: LintSeverity;
  message: string;
  suggestion: string;
  line?: number;
}

export interface LintReport {
  score: number; // 0-100
  fileType: string;
  totalIssues: number;
  issuesBySeverity: { error: number; warning: number; info: number };
  issues: LintIssue[];
  passed: { ruleId: string; ruleName: string }[];
  rulesChecked: number;
  rulesetLastUpdated: string;
}

// ─── Meta Types ───

export interface ScanMeta {
  lastScanTimestamp: string;
  sourceStats: Record<string, { fetched: number; extracted: number }>;
  totalPractices: number;
  totalRules: number;
}
