import { getAllPractices, getCategories } from "@/lib/data";
import { PracticeList } from "@/components/best-practices/practice-list";
import { CategoryNav } from "@/components/best-practices/category-nav";

export const metadata = {
  title: "Best Practices | Claude Code CoE",
  description: "Browse all Claude Code best practices with search and filtering.",
};

export default function BestPracticesPage() {
  const practices = getAllPractices();
  const categories = getCategories();

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <h1 className="text-3xl font-bold mb-2">Best Practices</h1>
      <p className="text-muted mb-8">
        Browse {practices.length} curated best practices for Claude Code across{" "}
        {categories.length} categories.
      </p>

      <div className="mb-8">
        <CategoryNav categories={categories} />
      </div>

      <PracticeList practices={practices} />
    </div>
  );
}
