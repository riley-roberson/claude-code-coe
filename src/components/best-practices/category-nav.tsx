import Link from "next/link";
import type { BestPracticeCategory } from "@/lib/types";

interface CategoryNavProps {
  categories: { slug: BestPracticeCategory; label: string; count: number }[];
  activeCategory?: BestPracticeCategory;
}

export function CategoryNav({ categories, activeCategory }: CategoryNavProps) {
  return (
    <nav className="flex flex-wrap gap-2">
      <Link
        href="/best-practices"
        className={`px-3 py-1.5 text-sm rounded-lg transition-colors ${
          !activeCategory
            ? "bg-accent text-white"
            : "bg-card text-muted hover:text-foreground border border-border"
        }`}
      >
        All
      </Link>
      {categories.map((cat) => (
        <Link
          key={cat.slug}
          href={`/best-practices/${cat.slug}`}
          className={`px-3 py-1.5 text-sm rounded-lg transition-colors ${
            activeCategory === cat.slug
              ? "bg-accent text-white"
              : "bg-card text-muted hover:text-foreground border border-border"
          }`}
        >
          {cat.label} ({cat.count})
        </Link>
      ))}
    </nav>
  );
}
