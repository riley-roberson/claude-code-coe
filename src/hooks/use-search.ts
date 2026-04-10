"use client";

import { useState, useMemo } from "react";
import type { BestPracticeEntry } from "@/lib/types";

export function useSearch(items: BestPracticeEntry[]) {
  const [query, setQuery] = useState("");
  const [sortBy, setSortBy] = useState<"relevance" | "date" | "title">(
    "relevance"
  );

  const filtered = useMemo(() => {
    let result = items;

    if (query.trim()) {
      const lower = query.toLowerCase();
      result = result.filter(
        (item) =>
          item.title.toLowerCase().includes(lower) ||
          item.description.toLowerCase().includes(lower) ||
          item.tags.some((t) => t.toLowerCase().includes(lower))
      );
    }

    switch (sortBy) {
      case "relevance":
        result = [...result].sort(
          (a, b) => b.relevanceScore - a.relevanceScore
        );
        break;
      case "date":
        result = [...result].sort(
          (a, b) =>
            new Date(b.dateAdded).getTime() - new Date(a.dateAdded).getTime()
        );
        break;
      case "title":
        result = [...result].sort((a, b) => a.title.localeCompare(b.title));
        break;
    }

    return result;
  }, [items, query, sortBy]);

  return { query, setQuery, sortBy, setSortBy, filtered };
}
