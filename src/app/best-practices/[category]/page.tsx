import { notFound } from "next/navigation";
import { getPracticesByCategory, getCategories } from "@/lib/data";
import { PracticeList } from "@/components/best-practices/practice-list";
import { CategoryNav } from "@/components/best-practices/category-nav";
import type { BestPracticeCategory } from "@/lib/types";

const validCategories: BestPracticeCategory[] = [
  "skills",
  "tools",
  "context-files",
  "workflows",
  "tips",
];

const categoryLabels: Record<BestPracticeCategory, string> = {
  skills: "Skills",
  tools: "Tools",
  "context-files": "Context Files",
  workflows: "Workflows",
  tips: "Tips & Tricks",
};

export function generateStaticParams() {
  return validCategories.map((category) => ({ category }));
}

export function generateMetadata({
  params,
}: {
  params: Promise<{ category: string }>;
}) {
  // Use a sync wrapper approach for static generation
  return params.then(({ category }) => {
    const label =
      categoryLabels[category as BestPracticeCategory] || category;
    return {
      title: `${label} | Best Practices | Claude Code CoE`,
      description: `Claude Code best practices for ${label.toLowerCase()}.`,
    };
  });
}

export default async function CategoryPage({
  params,
}: {
  params: Promise<{ category: string }>;
}) {
  const { category } = await params;

  if (!validCategories.includes(category as BestPracticeCategory)) {
    notFound();
  }

  const cat = category as BestPracticeCategory;
  const practices = getPracticesByCategory(cat);
  const categories = getCategories();
  const label = categoryLabels[cat];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <h1 className="text-3xl font-bold mb-2">{label}</h1>
      <p className="text-muted mb-8">
        {practices.length} best practice{practices.length !== 1 ? "s" : ""} in
        this category.
      </p>

      <div className="mb-8">
        <CategoryNav categories={categories} activeCategory={cat} />
      </div>

      <PracticeList practices={practices} />
    </div>
  );
}
