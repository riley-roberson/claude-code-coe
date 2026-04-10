"use client";

import { FileUpload } from "@/components/ui/file-upload";
import { LintReport } from "@/components/linter/lint-report";
import { useLint } from "@/hooks/use-lint";

export default function LinterPage() {
  const { report, loading, error, analyzedFilename, lint, reset } = useLint();

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <h1 className="text-3xl font-bold mb-2">Configuration Linter</h1>
      <p className="text-muted mb-8">
        Upload your CLAUDE.md, skill files, or settings.json to get instant,
        rule-based feedback with actionable suggestions. No data is sent to any
        LLM — all checks run server-side against our curated ruleset.
      </p>

      {!report && !loading && (
        <FileUpload onContent={lint} />
      )}

      {loading && (
        <div className="flex items-center justify-center py-16">
          <div className="flex items-center gap-3 text-muted">
            <svg
              className="animate-spin w-5 h-5"
              fill="none"
              viewBox="0 0 24 24"
            >
              <circle
                className="opacity-25"
                cx="12"
                cy="12"
                r="10"
                stroke="currentColor"
                strokeWidth="4"
              />
              <path
                className="opacity-75"
                fill="currentColor"
                d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
              />
            </svg>
            <span>Analyzing {analyzedFilename}...</span>
          </div>
        </div>
      )}

      {error && (
        <div className="bg-error/10 border border-error/30 rounded-lg p-4 text-error mb-4">
          <p className="font-medium">Error</p>
          <p className="text-sm">{error}</p>
          <button
            onClick={reset}
            className="text-sm underline mt-2"
          >
            Try again
          </button>
        </div>
      )}

      {report && analyzedFilename && (
        <LintReport
          report={report}
          filename={analyzedFilename}
          onReset={reset}
        />
      )}
    </div>
  );
}
