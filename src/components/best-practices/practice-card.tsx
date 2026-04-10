"use client";

import { useState } from "react";
import { Badge } from "@/components/ui/badge";
import type { BestPracticeEntry } from "@/lib/types";

const sourceColors: Record<string, "accent" | "success" | "info" | "warning"> =
  {
    "anthropic-docs": "accent",
    github: "success",
    blog: "info",
    reddit: "warning",
    discord: "info",
    manual: "default" as "info",
  };

export function PracticeCard({ practice }: { practice: BestPracticeEntry }) {
  const [expanded, setExpanded] = useState(false);

  return (
    <div className="bg-card border border-border rounded-lg p-6 transition-colors hover:border-muted">
      <div className="flex items-start justify-between gap-3 mb-2">
        <h3 className="font-semibold text-foreground">{practice.title}</h3>
        <span className="text-xs font-mono text-accent bg-accent-dim/30 px-2 py-0.5 rounded shrink-0">
          {practice.relevanceScore}
        </span>
      </div>

      <p className="text-sm text-muted mb-3">{practice.description}</p>

      <div className="flex flex-wrap gap-1.5 mb-3">
        <Badge variant={sourceColors[practice.source.type] || "info"}>
          {practice.source.name}
        </Badge>
        {practice.tags.slice(0, 4).map((tag) => (
          <Badge key={tag}>{tag}</Badge>
        ))}
      </div>

      {practice.body && (
        <>
          <button
            onClick={() => setExpanded(!expanded)}
            className="text-xs text-accent hover:text-accent-light transition-colors"
          >
            {expanded ? "Show less" : "Show more"}
          </button>
          {expanded && (
            <div className="mt-3 pt-3 border-t border-border text-sm text-foreground/80 prose-sm">
              <pre className="whitespace-pre-wrap font-sans text-sm leading-relaxed">
                {practice.body}
              </pre>
            </div>
          )}
        </>
      )}
    </div>
  );
}
