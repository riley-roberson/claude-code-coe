import fs from "fs";
import path from "path";
import type { BestPracticeEntry, LintRule, ScanMeta } from "../src/lib/types.js";
import type { ScannerConfig, RawContent, CategorizedEntry, PipelineResult } from "./types.js";
import { fetchAnthropicDocs } from "./sources/anthropic-docs.js";
import { fetchGitHubRepo } from "./sources/github-repo.js";
import { fetchCommunityBlogs } from "./sources/community-blogs.js";
import { fetchReddit } from "./sources/reddit.js";
import { fetchDiscord } from "./sources/discord.js";
import { extractContent } from "./processors/content-extractor.js";
import { categorize } from "./processors/categorizer.js";
import { deduplicate } from "./processors/deduplicator.js";
import { generateRules } from "./processors/rule-generator.js";

const dataDir = path.join(process.cwd(), "data");

function readJSON<T>(filePath: string, fallback: T): T {
  try {
    return JSON.parse(fs.readFileSync(filePath, "utf-8")) as T;
  } catch {
    return fallback;
  }
}

function writeJSON(filePath: string, data: unknown): void {
  fs.mkdirSync(path.dirname(filePath), { recursive: true });
  fs.writeFileSync(filePath, JSON.stringify(data, null, 2) + "\n", "utf-8");
}

// ─── Stage 1: Fetch ───

async function fetchAll(
  config: ScannerConfig
): Promise<{ raw: RawContent[]; stats: Record<string, { fetched: number; extracted: number }> }> {
  console.log("\n=== Stage 1: Fetch ===");
  const raw: RawContent[] = [];
  const stats: Record<string, { fetched: number; extracted: number }> = {};

  if (config.sources.anthropicDocs.enabled) {
    const docs = await fetchAnthropicDocs(
      config.sources.anthropicDocs.llmsTxtUrl
    );
    raw.push(...docs);
    stats["anthropic-docs"] = { fetched: docs.length, extracted: 0 };
  }

  if (config.sources.github.enabled) {
    const gh = await fetchGitHubRepo(
      config.sources.github.owner,
      config.sources.github.repo
    );
    raw.push(...gh);
    stats["github"] = { fetched: gh.length, extracted: 0 };
  }

  if (config.sources.communityBlogs.enabled) {
    const blogs = await fetchCommunityBlogs(
      config.sources.communityBlogs.urls
    );
    raw.push(...blogs);
    stats["blog"] = { fetched: blogs.length, extracted: 0 };
  }

  if (config.sources.reddit.enabled) {
    const reddit = await fetchReddit(
      config.sources.reddit.subreddits,
      config.sources.reddit.minScore
    );
    raw.push(...reddit);
    stats["reddit"] = { fetched: reddit.length, extracted: 0 };
  }

  if (config.sources.discord.enabled) {
    const discord = await fetchDiscord(config.sources.discord.messageUrls);
    raw.push(...discord);
    stats["discord"] = { fetched: discord.length, extracted: 0 };
  }

  console.log(`Total raw content fetched: ${raw.length}`);
  return { raw, stats };
}

// ─── Stage 2-4: Process ───

function processEntries(
  raw: RawContent[],
  threshold: number
): CategorizedEntry[] {
  console.log("\n=== Stage 2: Extract ===");
  const extracted = extractContent(raw);

  console.log("\n=== Stage 3: Categorize ===");
  const categorized = categorize(extracted);

  console.log("\n=== Stage 4: Deduplicate ===");
  const deduped = deduplicate(categorized, threshold);

  return deduped;
}

// ─── Stage 5: Generate Rules ───

function generateNewRules(entries: CategorizedEntry[]): LintRule[] {
  console.log("\n=== Stage 5: Generate Rules ===");
  return generateRules(entries);
}

// ─── Merge Logic ───

function mergeEntries(
  existing: BestPracticeEntry[],
  newEntries: CategorizedEntry[]
): { merged: BestPracticeEntry[]; added: number; updated: number } {
  const existingMap = new Map(existing.map((e) => [e.title.toLowerCase(), e]));
  const now = new Date().toISOString();
  let added = 0;
  let updated = 0;

  for (const entry of newEntries) {
    const key = entry.title.toLowerCase();
    const existing = existingMap.get(key);

    if (existing) {
      // Update dateLastVerified
      existing.dateLastVerified = now;
      if (entry.relevanceScore > existing.relevanceScore) {
        existing.relevanceScore = entry.relevanceScore;
      }
      updated++;
    } else {
      // Add new entry
      const id = `scan-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`;
      existingMap.set(key, {
        id,
        title: entry.title,
        description: entry.description,
        body: entry.body,
        category: entry.category,
        tags: entry.tags,
        source: entry.source,
        dateAdded: now,
        dateLastVerified: now,
        relevanceScore: entry.relevanceScore,
      });
      added++;
    }
  }

  return {
    merged: Array.from(existingMap.values()),
    added,
    updated,
  };
}

function mergeRules(
  existingSeedRules: LintRule[],
  existingAutoRules: LintRule[],
  newAutoRules: LintRule[]
): { merged: LintRule[]; newCount: number } {
  // Seed rules are always preserved
  const seedIds = new Set(existingSeedRules.map((r) => r.id));

  // Merge auto rules by name
  const autoMap = new Map(existingAutoRules.map((r) => [r.name.toLowerCase(), r]));
  let newCount = 0;

  for (const rule of newAutoRules) {
    const key = rule.name.toLowerCase();
    if (!autoMap.has(key)) {
      autoMap.set(key, rule);
      newCount++;
    }
  }

  const allAutoRules = Array.from(autoMap.values());
  return {
    merged: [...existingSeedRules, ...allAutoRules.filter((r) => !seedIds.has(r.id))],
    newCount,
  };
}

// ─── Write Data ───

function writeData(
  practicesByCategory: Record<string, BestPracticeEntry[]>,
  allRules: LintRule[],
  meta: ScanMeta
): void {
  // Write best practices by category
  for (const [category, entries] of Object.entries(practicesByCategory)) {
    writeJSON(
      path.join(dataDir, "best-practices", `${category}.json`),
      entries
    );
  }

  // Write rules (split by target)
  const claudeMdRules = allRules.filter((r) =>
    r.targets.includes("claude-md")
  );
  const skillRules = allRules.filter((r) => r.targets.includes("skill-md"));
  const settingsRules = allRules.filter((r) =>
    r.targets.includes("settings-json")
  );
  const generalRules = allRules.filter(
    (r) =>
      r.targets.includes("any") ||
      (!r.targets.includes("claude-md") &&
        !r.targets.includes("skill-md") &&
        !r.targets.includes("settings-json"))
  );

  writeJSON(path.join(dataDir, "rules", "claude-md-rules.json"), claudeMdRules);
  writeJSON(path.join(dataDir, "rules", "skill-rules.json"), skillRules);
  writeJSON(path.join(dataDir, "rules", "settings-rules.json"), settingsRules);
  writeJSON(path.join(dataDir, "rules", "general-rules.json"), generalRules);

  // Write meta
  writeJSON(path.join(dataDir, "meta.json"), meta);
}

// ─── Main Pipeline ───

export async function runPipeline(
  config: ScannerConfig
): Promise<PipelineResult> {
  console.log("Starting scanner pipeline...");
  console.log(`Dry run: ${config.dryRun}`);

  // Stage 1: Fetch
  const { raw, stats } = await fetchAll(config);

  // Stage 2-4: Process
  const processed = processEntries(
    raw,
    config.deduplication.similarityThreshold
  );

  // Update extraction stats
  for (const entry of processed) {
    const sourceType = entry.source.type;
    if (stats[sourceType]) {
      stats[sourceType].extracted++;
    }
  }

  // Stage 5: Generate rules
  const newAutoRules = generateNewRules(processed);

  // Load existing data
  const categories = [
    "skills",
    "tools",
    "context-files",
    "workflows",
    "tips",
  ] as const;

  const existingByCategory: Record<string, BestPracticeEntry[]> = {};
  for (const cat of categories) {
    existingByCategory[cat] = readJSON(
      path.join(dataDir, "best-practices", `${cat}.json`),
      []
    );
  }

  // Merge practices by category
  const mergedByCategory: Record<string, BestPracticeEntry[]> = {};
  let totalAdded = 0;
  let totalUpdated = 0;

  for (const cat of categories) {
    const categoryEntries = processed.filter((e) => e.category === cat);
    const { merged, added, updated } = mergeEntries(
      existingByCategory[cat],
      categoryEntries
    );
    mergedByCategory[cat] = merged;
    totalAdded += added;
    totalUpdated += updated;
  }

  // Load seed rules (never overwritten)
  const seedRules: LintRule[] = [];
  const seedDir = path.join(process.cwd(), "scanner", "seed-rules");
  for (const file of ["claude-md.json", "skill-md.json", "settings.json"]) {
    seedRules.push(
      ...readJSON<LintRule[]>(path.join(seedDir, file), [])
    );
  }

  // Load existing auto rules
  const existingAutoRules = readJSON<LintRule[]>(
    path.join(dataDir, "rules", "claude-md-rules.json"),
    []
  )
    .concat(readJSON(path.join(dataDir, "rules", "skill-rules.json"), []))
    .concat(readJSON(path.join(dataDir, "rules", "settings-rules.json"), []))
    .concat(readJSON(path.join(dataDir, "rules", "general-rules.json"), []))
    .filter((r: LintRule) => r.id.startsWith("auto-"));

  const { merged: allRules, newCount: newRulesCount } = mergeRules(
    seedRules,
    existingAutoRules,
    newAutoRules
  );

  const totalPractices = Object.values(mergedByCategory).reduce(
    (sum, arr) => sum + arr.length,
    0
  );

  const meta: ScanMeta = {
    lastScanTimestamp: new Date().toISOString(),
    sourceStats: stats,
    totalPractices,
    totalRules: allRules.length,
  };

  // Summary
  console.log("\n=== Summary ===");
  console.log(`New practices: ${totalAdded}`);
  console.log(`Updated practices: ${totalUpdated}`);
  console.log(`New rules: ${newRulesCount}`);
  console.log(`Total practices: ${totalPractices}`);
  console.log(`Total rules: ${allRules.length}`);

  // Write unless dry run
  if (!config.dryRun) {
    console.log("\nWriting data...");
    writeData(mergedByCategory, allRules, meta);
    console.log("Data written successfully.");
  } else {
    console.log("\nDry run - no data written.");
  }

  return {
    newPractices: totalAdded,
    updatedPractices: totalUpdated,
    newRules: newRulesCount,
    totalPractices,
    totalRules: allRules.length,
    sourceStats: stats,
  };
}
