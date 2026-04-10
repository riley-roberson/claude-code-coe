"use client";

import { useState, useCallback } from "react";
import type { LintReport } from "@/lib/types";

export function useLint() {
  const [report, setReport] = useState<LintReport | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [analyzedFilename, setAnalyzedFilename] = useState<string | null>(null);

  const lint = useCallback(async (content: string, filename: string) => {
    setLoading(true);
    setError(null);
    setReport(null);
    setAnalyzedFilename(filename);

    try {
      const res = await fetch("/api/lint", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ content, filename }),
      });

      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || "Lint request failed.");
      }

      const data = (await res.json()) as LintReport;
      setReport(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unknown error");
    } finally {
      setLoading(false);
    }
  }, []);

  const reset = useCallback(() => {
    setReport(null);
    setError(null);
    setAnalyzedFilename(null);
  }, []);

  return { report, loading, error, analyzedFilename, lint, reset };
}
