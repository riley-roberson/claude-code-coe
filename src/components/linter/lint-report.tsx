"use client";

import { ScoreGauge } from "@/components/ui/score-gauge";
import { Badge } from "@/components/ui/badge";
import { IssueCard } from "./issue-card";
import type { LintReport as LintReportType } from "@/lib/types";

export function LintReport({
  report,
  filename,
  onReset,
}: {
  report: LintReportType;
  filename: string;
  onReset: () => void;
}) {
  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex items-start justify-between">
        <div>
          <h2 className="text-2xl font-bold mb-1">Lint Report</h2>
          <div className="flex items-center gap-2 text-sm text-muted">
            <span className="font-mono">{filename}</span>
            <Badge>{report.fileType}</Badge>
            <span>{report.rulesChecked} rules checked</span>
          </div>
        </div>
        <button
          onClick={onReset}
          className="text-sm text-muted hover:text-foreground transition-colors"
        >
          Analyze another file
        </button>
      </div>

      {/* Score + Summary */}
      <div className="flex flex-col sm:flex-row items-center gap-8 bg-card border border-border rounded-lg p-8">
        <ScoreGauge score={report.score} />
        <div className="flex-1 grid grid-cols-3 gap-4 text-center">
          <div>
            <div className="text-2xl font-bold text-error">
              {report.issuesBySeverity.error}
            </div>
            <div className="text-sm text-muted">Errors</div>
          </div>
          <div>
            <div className="text-2xl font-bold text-warning">
              {report.issuesBySeverity.warning}
            </div>
            <div className="text-sm text-muted">Warnings</div>
          </div>
          <div>
            <div className="text-2xl font-bold text-blue-400">
              {report.issuesBySeverity.info}
            </div>
            <div className="text-sm text-muted">Info</div>
          </div>
        </div>
      </div>

      {/* Issues */}
      {report.issues.length > 0 && (
        <div>
          <h3 className="text-lg font-semibold mb-4">
            Issues ({report.totalIssues})
          </h3>
          <div className="space-y-3">
            {report.issues.map((issue, i) => (
              <IssueCard key={`${issue.ruleId}-${i}`} issue={issue} />
            ))}
          </div>
        </div>
      )}

      {/* Passed */}
      {report.passed.length > 0 && (
        <div>
          <h3 className="text-lg font-semibold mb-4">
            Passed ({report.passed.length})
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            {report.passed.map((p) => (
              <div
                key={p.ruleId}
                className="flex items-center gap-2 text-sm text-success/80 bg-success/5 border border-success/10 rounded-lg px-4 py-2"
              >
                <svg
                  className="w-4 h-4 shrink-0"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M5 13l4 4L19 7"
                  />
                </svg>
                <span>{p.ruleName}</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
