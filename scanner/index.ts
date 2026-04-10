import { defaultConfig } from "./config.js";
import { runPipeline } from "./pipeline.js";
import type { ScannerConfig } from "./types.js";

async function main() {
  const args = process.argv.slice(2);
  const isDryRun = args.includes("--dry-run");

  const config: ScannerConfig = {
    ...defaultConfig,
    dryRun: isDryRun,
  };

  // Allow disabling specific sources via CLI flags
  if (args.includes("--no-docs")) config.sources.anthropicDocs.enabled = false;
  if (args.includes("--no-github")) config.sources.github.enabled = false;
  if (args.includes("--no-blogs")) config.sources.communityBlogs.enabled = false;
  if (args.includes("--no-reddit")) config.sources.reddit.enabled = false;
  if (args.includes("--no-discord")) config.sources.discord.enabled = false;

  console.log("╔══════════════════════════════════════╗");
  console.log("║   Claude Code CoE - Scanner CLI      ║");
  console.log("╚══════════════════════════════════════╝");

  if (isDryRun) {
    console.log("\n⚠ DRY RUN MODE - no files will be written\n");
  }

  const enabledSources = Object.entries(config.sources)
    .filter(([, v]) => v.enabled)
    .map(([k]) => k);
  console.log(`Enabled sources: ${enabledSources.join(", ")}`);

  try {
    const result = await runPipeline(config);

    console.log("\n╔══════════════════════════════════════╗");
    console.log("║   Scan Complete                      ║");
    console.log("╚══════════════════════════════════════╝");
    console.log(`  New practices:     ${result.newPractices}`);
    console.log(`  Updated practices: ${result.updatedPractices}`);
    console.log(`  New rules:         ${result.newRules}`);
    console.log(`  Total practices:   ${result.totalPractices}`);
    console.log(`  Total rules:       ${result.totalRules}`);

    if (!isDryRun) {
      console.log(
        "\nData written to data/. Run `git diff` to review changes."
      );
    }
  } catch (err) {
    console.error("\nScanner failed:", err);
    process.exit(1);
  }
}

main();
