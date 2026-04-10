import matter from "gray-matter";
import type { LintTarget } from "./types";

export interface ParsedFile {
  fileType: LintTarget;
  content: string;
  frontmatter: Record<string, unknown> | null;
  bodyWithoutFrontmatter: string;
  json: Record<string, unknown> | null;
}

export function detectFileType(filename: string): LintTarget {
  const lower = filename.toLowerCase();

  if (lower === "claude.md" || lower.endsWith("/claude.md")) {
    return "claude-md";
  }
  if (
    lower === "settings.json" ||
    lower.endsWith("/settings.json") ||
    lower.endsWith(".claude/settings.json")
  ) {
    return "settings-json";
  }
  if (
    lower === "hooks.json" ||
    lower.includes("hooks") && lower.endsWith(".json")
  ) {
    return "hooks-config";
  }
  if (lower.endsWith(".md")) {
    return "skill-md";
  }
  if (lower.endsWith(".json")) {
    return "settings-json";
  }

  return "any";
}

export function parseFile(content: string, filename: string): ParsedFile {
  const fileType = detectFileType(filename);
  let frontmatter: Record<string, unknown> | null = null;
  let bodyWithoutFrontmatter = content;
  let json: Record<string, unknown> | null = null;

  // Try to parse frontmatter for markdown files
  if (fileType === "claude-md" || fileType === "skill-md") {
    try {
      const parsed = matter(content);
      if (Object.keys(parsed.data).length > 0) {
        frontmatter = parsed.data;
      }
      bodyWithoutFrontmatter = parsed.content;
    } catch {
      // No frontmatter or invalid - that's OK
    }
  }

  // Try to parse JSON for json files
  if (fileType === "settings-json" || fileType === "hooks-config") {
    try {
      json = JSON.parse(content);
    } catch {
      // Invalid JSON - the linter will catch this
    }
  }

  return {
    fileType,
    content,
    frontmatter,
    bodyWithoutFrontmatter,
    json,
  };
}
