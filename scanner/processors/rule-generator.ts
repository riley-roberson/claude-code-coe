import type { LintRule, LintCheckType, LintSeverity, LintTarget } from "../../src/lib/types.js";
import type { CategorizedEntry, RuleTemplate } from "../types.js";

// Template registry: patterns in entry text that map to lint rules
const templates: RuleTemplate[] = [
  {
    id: "tmpl-section-required",
    pattern: /should (have|include|contain) (?:a |an )?(#+ \w[\w\s]*) section/i,
    checkType: "section-present",
    targets: ["claude-md"],
    severity: "warning",
    paramsFn: (_match, _text) => ({
      patterns: [_match[2]],
    }),
    nameFn: (match) => `Should have ${match[2]} section`,
    descriptionFn: (match) => `File should include a "${match[2]}" section.`,
    suggestionFn: (match) => `Add a "${match[2]}" section to your file.`,
  },
  {
    id: "tmpl-pattern-avoid",
    pattern:
      /(?:avoid|never|don't|do not) (?:use |using |include |including )?([\w\s.()-]+?)(?:\.|,|$)/i,
    checkType: "pattern-absent",
    targets: ["claude-md", "skill-md"],
    severity: "warning",
    paramsFn: (match) => ({
      pattern: match[1].trim().replace(/[.*+?^${}()|[\]\\]/g, "\\$&"),
    }),
    nameFn: (match) => `Avoid ${match[1].trim()}`,
    descriptionFn: (match) => `Should not contain "${match[1].trim()}".`,
    suggestionFn: (match) => `Remove or replace "${match[1].trim()}".`,
  },
  {
    id: "tmpl-must-include",
    pattern:
      /(?:always|must|should) (?:include|have|use|specify) (?:a |an |the )?([\w\s.-]+?)(?:\s+(?:in|for|when)|[.,]|$)/i,
    checkType: "pattern-present",
    targets: ["claude-md", "skill-md"],
    severity: "info",
    paramsFn: (match) => ({
      pattern: match[1].trim().replace(/[.*+?^${}()|[\]\\]/g, "\\$&"),
    }),
    nameFn: (match) => `Should include ${match[1].trim()}`,
    descriptionFn: (match) => `File should include "${match[1].trim()}".`,
    suggestionFn: (match) =>
      `Consider adding "${match[1].trim()}" to your file.`,
  },
  {
    id: "tmpl-frontmatter-field",
    pattern:
      /frontmatter (?:should |must )?(?:include|have|contain) (?:a |an |the )?['"]?([\w-]+)['"]?/i,
    checkType: "frontmatter-field",
    targets: ["skill-md"],
    severity: "warning",
    paramsFn: (match) => ({ field: match[1] }),
    nameFn: (match) => `Frontmatter should have ${match[1]}`,
    descriptionFn: (match) =>
      `Skill frontmatter should include a "${match[1]}" field.`,
    suggestionFn: (match) =>
      `Add a "${match[1]}" field to your skill frontmatter.`,
  },
  {
    id: "tmpl-max-lines",
    pattern:
      /(?:keep|limit|under|less than|no more than) (\d+) lines/i,
    checkType: "max-line-count",
    targets: ["claude-md", "skill-md"],
    severity: "warning",
    paramsFn: (match) => ({ max: parseInt(match[1], 10) }),
    nameFn: (match) => `Keep under ${match[1]} lines`,
    descriptionFn: (match) =>
      `File should not exceed ${match[1]} lines.`,
    suggestionFn: (match) =>
      `Reduce file to under ${match[1]} lines. Extract detailed content to separate files.`,
  },
];

let autoRuleCounter = 0;

function generateRuleId(): string {
  autoRuleCounter++;
  return `auto-${String(autoRuleCounter).padStart(3, "0")}`;
}

export function generateRules(
  entries: CategorizedEntry[]
): LintRule[] {
  autoRuleCounter = 0;
  const generated: LintRule[] = [];
  const seenPatterns = new Set<string>();

  for (const entry of entries) {
    const fullText = `${entry.title}. ${entry.description}. ${entry.body}`;

    for (const template of templates) {
      const match = fullText.match(template.pattern);
      if (!match) continue;

      // Deduplicate by pattern key
      const patternKey = `${template.id}:${match[1]}`;
      if (seenPatterns.has(patternKey)) continue;
      seenPatterns.add(patternKey);

      const rule: LintRule = {
        id: generateRuleId(),
        name: template.nameFn(match),
        description: template.descriptionFn(match),
        targets: template.targets,
        severity: template.severity,
        checkType: template.checkType,
        params: template.paramsFn(match, fullText),
        suggestion: template.suggestionFn(match),
        derivedFrom: entry.title,
        enabled: true,
      };

      generated.push(rule);
    }
  }

  console.log(`  Generated ${generated.length} rules from ${entries.length} entries`);
  return generated;
}
