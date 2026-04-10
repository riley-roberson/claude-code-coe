import type { LintRule, LintIssue, LintReport, LintSeverity } from "./types";
import type { ParsedFile } from "./file-parsers";
import { parseFile } from "./file-parsers";
import { getRulesForTarget } from "./rules-loader";

type Evaluator = (
  rule: LintRule,
  file: ParsedFile
) => LintIssue | null;

const evaluators: Record<string, Evaluator> = {
  "max-line-count": (rule, file) => {
    const max = rule.params.max as number;
    const lines = file.content.split("\n").length;
    if (lines > max) {
      return makeIssue(
        rule,
        `File has ${lines} lines, exceeding the maximum of ${max}.`
      );
    }
    return null;
  },

  "min-line-count": (rule, file) => {
    const min = rule.params.min as number;
    const lines = file.content.split("\n").length;
    if (lines < min) {
      return makeIssue(
        rule,
        `File has ${lines} lines, below the minimum of ${min}.`
      );
    }
    return null;
  },

  "section-present": (rule, file) => {
    const patterns = rule.params.patterns as string[];
    const found = patterns.some((p) => file.content.includes(p));
    if (!found) {
      return makeIssue(
        rule,
        `Missing expected section. Expected one of: ${patterns.join(", ")}`
      );
    }
    return null;
  },

  "section-absent": (rule, file) => {
    const patterns = rule.params.patterns as string[];
    const found = patterns.find((p) => file.content.includes(p));
    if (found) {
      return makeIssue(rule, `Found unwanted section: ${found}`);
    }
    return null;
  },

  "pattern-present": (rule, file) => {
    const pattern = rule.params.pattern as string;
    try {
      const regex = new RegExp(pattern, "m");
      if (!regex.test(file.content)) {
        return makeIssue(rule, `Expected pattern not found: ${pattern}`);
      }
    } catch {
      // Invalid regex - skip
    }
    return null;
  },

  "pattern-absent": (rule, file) => {
    const pattern = rule.params.pattern as string;
    try {
      const regex = new RegExp(pattern, "m");
      const match = file.content.match(regex);
      if (match) {
        const line = getLineNumber(file.content, match.index || 0);
        return makeIssue(
          rule,
          `Found unwanted pattern "${match[0]}" at line ${line}.`,
          line
        );
      }
    } catch {
      // Invalid regex - skip
    }
    return null;
  },

  "frontmatter-field": (rule, file) => {
    const field = rule.params.field as string;
    if (!file.frontmatter) {
      return makeIssue(rule, `No frontmatter found. Expected field "${field}".`);
    }
    if (!(field in file.frontmatter)) {
      return makeIssue(
        rule,
        `Frontmatter missing field "${field}".`
      );
    }
    return null;
  },

  "frontmatter-field-absent": (rule, file) => {
    const field = rule.params.field as string;
    if (file.frontmatter && field in file.frontmatter) {
      return makeIssue(
        rule,
        `Frontmatter contains unwanted field "${field}".`
      );
    }
    return null;
  },

  "json-field-present": (rule, file) => {
    const field = rule.params.field as string;
    if (field === "$root") {
      if (!file.json) {
        return makeIssue(rule, "File is not valid JSON.");
      }
      return null;
    }
    if (!file.json) {
      return makeIssue(rule, `File is not valid JSON. Cannot check for field "${field}".`);
    }
    if (!(field in file.json)) {
      return makeIssue(rule, `JSON missing field "${field}".`);
    }
    return null;
  },

  "json-field-value": (rule, file) => {
    const field = rule.params.field as string;
    const expected = rule.params.value;
    if (!file.json) {
      return makeIssue(rule, `File is not valid JSON.`);
    }
    if (!(field in file.json)) {
      return makeIssue(rule, `JSON missing field "${field}".`);
    }
    const actual = file.json[field];
    if (JSON.stringify(actual) !== JSON.stringify(expected)) {
      return makeIssue(
        rule,
        `Field "${field}" has value ${JSON.stringify(actual)}, expected ${JSON.stringify(expected)}.`
      );
    }
    return null;
  },

  "json-field-absent": (rule, file) => {
    const field = rule.params.field as string;
    if (file.json && field in file.json) {
      return makeIssue(rule, `JSON contains unwanted field "${field}".`);
    }
    return null;
  },

  "no-code-blocks": (rule, file) => {
    const match = file.content.match(/```/);
    if (match) {
      const line = getLineNumber(file.content, match.index || 0);
      return makeIssue(rule, `Code block found at line ${line}.`, line);
    }
    return null;
  },

  "uses-imports": (rule, file) => {
    const regex = /^@\S+/m;
    if (!regex.test(file.content)) {
      return makeIssue(rule, "No @-imports found.");
    }
    return null;
  },

  "custom-regex": (rule, file) => {
    const pattern = rule.params.pattern as string;
    const flags = (rule.params.flags as string) || "";
    const shouldMatch = rule.params.shouldMatch as boolean;
    try {
      const regex = new RegExp(pattern, flags);
      const matches = regex.test(file.content);
      if (shouldMatch && !matches) {
        return makeIssue(rule, `Expected pattern not found.`);
      }
      if (!shouldMatch && matches) {
        return makeIssue(rule, `Unwanted pattern found.`);
      }
    } catch {
      // Invalid regex - skip
    }
    return null;
  },
};

function makeIssue(
  rule: LintRule,
  message: string,
  line?: number
): LintIssue {
  return {
    ruleId: rule.id,
    ruleName: rule.name,
    severity: rule.severity,
    message,
    suggestion: rule.suggestion,
    line,
  };
}

function getLineNumber(content: string, index: number): number {
  return content.substring(0, index).split("\n").length;
}

function computeScore(
  issues: LintIssue[],
  totalRules: number
): number {
  if (totalRules === 0) return 100;

  const penalties = {
    error: 15,
    warning: 7,
    info: 2,
  };

  let totalPenalty = 0;
  for (const issue of issues) {
    totalPenalty += penalties[issue.severity] || 0;
  }

  return Math.max(0, Math.min(100, 100 - totalPenalty));
}

export function lintContent(
  content: string,
  filename: string
): LintReport {
  const file = parseFile(content, filename);
  const rules = getRulesForTarget(file.fileType);

  const issues: LintIssue[] = [];
  const passed: { ruleId: string; ruleName: string }[] = [];

  for (const rule of rules) {
    const evaluator = evaluators[rule.checkType];
    if (!evaluator) continue;

    const issue = evaluator(rule, file);
    if (issue) {
      issues.push(issue);
    } else {
      passed.push({ ruleId: rule.id, ruleName: rule.name });
    }
  }

  const issuesBySeverity: Record<LintSeverity, number> = {
    error: 0,
    warning: 0,
    info: 0,
  };
  for (const issue of issues) {
    issuesBySeverity[issue.severity]++;
  }

  return {
    score: computeScore(issues, rules.length),
    fileType: file.fileType,
    totalIssues: issues.length,
    issuesBySeverity,
    issues: issues.sort((a, b) => {
      const order: Record<LintSeverity, number> = {
        error: 0,
        warning: 1,
        info: 2,
      };
      return order[a.severity] - order[b.severity];
    }),
    passed,
    rulesChecked: rules.length,
    rulesetLastUpdated: new Date().toISOString(),
  };
}
