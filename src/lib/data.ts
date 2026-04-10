import fs from "fs";
import path from "path";
import type {
  BestPracticeCategory,
  BestPracticeEntry,
  LintRule,
  ScanMeta,
} from "./types";

const dataDir = path.join(process.cwd(), "data");

function readJSON<T>(filePath: string): T {
  const raw = fs.readFileSync(filePath, "utf-8");
  return JSON.parse(raw) as T;
}

// ─── Best Practices ───

export function getAllPractices(): BestPracticeEntry[] {
  const categories: BestPracticeCategory[] = [
    "skills",
    "tools",
    "context-files",
    "workflows",
    "tips",
  ];
  const all: BestPracticeEntry[] = [];
  for (const cat of categories) {
    const filePath = path.join(dataDir, "best-practices", `${cat}.json`);
    if (fs.existsSync(filePath)) {
      all.push(...readJSON<BestPracticeEntry[]>(filePath));
    }
  }
  return all.sort((a, b) => b.relevanceScore - a.relevanceScore);
}

export function getPracticesByCategory(
  category: BestPracticeCategory
): BestPracticeEntry[] {
  const filePath = path.join(dataDir, "best-practices", `${category}.json`);
  if (!fs.existsSync(filePath)) return [];
  return readJSON<BestPracticeEntry[]>(filePath).sort(
    (a, b) => b.relevanceScore - a.relevanceScore
  );
}

export function getCategories(): {
  slug: BestPracticeCategory;
  label: string;
  count: number;
}[] {
  const map: Record<BestPracticeCategory, string> = {
    skills: "Skills",
    tools: "Tools",
    "context-files": "Context Files",
    workflows: "Workflows",
    tips: "Tips & Tricks",
  };
  return (Object.entries(map) as [BestPracticeCategory, string][]).map(
    ([slug, label]) => ({
      slug,
      label,
      count: getPracticesByCategory(slug).length,
    })
  );
}

// ─── Lint Rules ───

export function getAllRules(): LintRule[] {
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
      all.push(...readJSON<LintRule[]>(filePath));
    }
  }
  return all;
}

// ─── Meta ───

export function getMeta(): ScanMeta {
  const filePath = path.join(dataDir, "meta.json");
  return readJSON<ScanMeta>(filePath);
}
