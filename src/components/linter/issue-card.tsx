import { Badge } from "@/components/ui/badge";
import type { LintIssue } from "@/lib/types";

const severityVariant: Record<string, "error" | "warning" | "info"> = {
  error: "error",
  warning: "warning",
  info: "info",
};

export function IssueCard({ issue }: { issue: LintIssue }) {
  return (
    <div className="bg-card border border-border rounded-lg p-4">
      <div className="flex items-start gap-3">
        <Badge variant={severityVariant[issue.severity]}>
          {issue.severity}
        </Badge>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-1">
            <span className="font-medium text-foreground text-sm">
              {issue.ruleName}
            </span>
            <span className="text-xs text-muted font-mono">
              {issue.ruleId}
            </span>
            {issue.line && (
              <span className="text-xs text-muted">line {issue.line}</span>
            )}
          </div>
          <p className="text-sm text-foreground/80 mb-2">{issue.message}</p>
          <p className="text-sm text-accent/80">{issue.suggestion}</p>
        </div>
      </div>
    </div>
  );
}
