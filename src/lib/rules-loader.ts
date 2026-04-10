import fs from "fs";
import path from "path";
import type { LintRule, LintTarget } from "./types";

const dataDir = path.join(process.cwd(), "data");

export function loadAllRules(): LintRule[] {
  const ruleFiles = [
    "claude-md-rules.json",
    "skill-rules.json",
    "settings-rules.json",
    "general-rules.json",
  ];

  const all: LintRule[] = [];
  for (const file of ruleFiles) {
    const filePath = path.join(dataDir, "rules", file);
    if (fs.existsSync(filePath)) {
      const raw = fs.readFileSync(filePath, "utf-8");
      all.push(...(JSON.parse(raw) as LintRule[]));
    }
  }

  return all.filter((r) => r.enabled);
}

export function getRulesForTarget(target: LintTarget): LintRule[] {
  const allRules = loadAllRules();
  return allRules.filter(
    (rule) => rule.targets.includes(target) || rule.targets.includes("any")
  );
}
