"use client";

import { useSearch } from "@/hooks/use-search";
import { SearchInput } from "@/components/ui/search-input";
import { PracticeCard } from "./practice-card";
import type { BestPracticeEntry } from "@/lib/types";

export function PracticeList({
  practices,
}: {
  practices: BestPracticeEntry[];
}) {
  const { query, setQuery, sortBy, setSortBy, filtered } =
    useSearch(practices);

  return (
    <div>
      <div className="flex flex-col sm:flex-row gap-3 mb-6">
        <div className="flex-1">
          <SearchInput
            value={query}
            onChange={setQuery}
            placeholder="Search practices by title, description, or tag..."
          />
        </div>
        <select
          value={sortBy}
          onChange={(e) =>
            setSortBy(e.target.value as "relevance" | "date" | "title")
          }
          className="bg-card border border-border rounded-lg px-3 py-2.5 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-accent/50"
        >
          <option value="relevance">Sort by Relevance</option>
          <option value="date">Sort by Date</option>
          <option value="title">Sort by Title</option>
        </select>
      </div>

      <p className="text-sm text-muted mb-4">
        {filtered.length} practice{filtered.length !== 1 ? "s" : ""} found
      </p>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {filtered.map((p) => (
          <PracticeCard key={p.id} practice={p} />
        ))}
      </div>

      {filtered.length === 0 && (
        <div className="text-center py-12 text-muted">
          No practices found matching &quot;{query}&quot;
        </div>
      )}
    </div>
  );
}
