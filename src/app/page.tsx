import Link from "next/link";
import { getAllPractices, getAllRules, getCategories, getMeta } from "@/lib/data";

export default function HomePage() {
  const meta = getMeta();
  const practices = getAllPractices();
  const rules = getAllRules();
  const categories = getCategories();
  const featured = practices.slice(0, 6);

  const lastScanned = new Date(meta.lastScanTimestamp).toLocaleDateString(
    "en-US",
    { year: "numeric", month: "long", day: "numeric" }
  );

  return (
    <div>
      {/* Hero */}
      <section className="relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-accent-dim/20 via-transparent to-transparent" />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 relative">
          <h1 className="text-5xl font-bold tracking-tight mb-4">
            Claude Code{" "}
            <span className="text-accent">Center of Excellence</span>
          </h1>
          <p className="text-xl text-muted max-w-2xl mb-8">
            A living knowledge hub of best practices for Claude Code. Browse
            curated guidance, lint your configuration files, and level up your
            AI-assisted development workflow.
          </p>
          <div className="flex gap-4">
            <Link
              href="/best-practices"
              className="inline-flex items-center px-6 py-3 bg-accent hover:bg-accent-light text-white font-medium rounded-lg transition-colors"
            >
              Browse Practices
            </Link>
            <Link
              href="/linter"
              className="inline-flex items-center px-6 py-3 bg-card hover:bg-card-hover text-foreground font-medium rounded-lg border border-border transition-colors"
            >
              Lint Your Files
            </Link>
          </div>
        </div>
      </section>

      {/* Stats Banner */}
      <section className="border-y border-border bg-card/30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6 text-center">
            <div>
              <div className="text-3xl font-bold text-accent">
                {practices.length}
              </div>
              <div className="text-sm text-muted">Best Practices</div>
            </div>
            <div>
              <div className="text-3xl font-bold text-accent">
                {rules.filter((r) => r.enabled).length}
              </div>
              <div className="text-sm text-muted">Lint Rules</div>
            </div>
            <div>
              <div className="text-3xl font-bold text-accent">
                {categories.length}
              </div>
              <div className="text-sm text-muted">Categories</div>
            </div>
            <div>
              <div className="text-3xl font-bold text-accent">
                {lastScanned}
              </div>
              <div className="text-sm text-muted">Last Updated</div>
            </div>
          </div>
        </div>
      </section>

      {/* Categories */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <h2 className="text-2xl font-bold mb-8">Categories</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {categories.map((cat) => (
            <Link
              key={cat.slug}
              href={`/best-practices/${cat.slug}`}
              className="bg-card hover:bg-card-hover border border-border rounded-lg p-6 transition-colors group"
            >
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-semibold group-hover:text-accent transition-colors">
                  {cat.label}
                </h3>
                <span className="text-sm text-muted bg-background px-2 py-1 rounded">
                  {cat.count}
                </span>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* Featured Practices */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-16">
        <h2 className="text-2xl font-bold mb-8">Top Practices</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {featured.map((p) => (
            <div
              key={p.id}
              className="bg-card border border-border rounded-lg p-6"
            >
              <div className="flex items-start justify-between gap-2 mb-2">
                <h3 className="font-semibold text-foreground">{p.title}</h3>
                <span className="text-xs font-mono text-accent bg-accent-dim/30 px-2 py-0.5 rounded shrink-0">
                  {p.relevanceScore}
                </span>
              </div>
              <p className="text-sm text-muted mb-3">{p.description}</p>
              <div className="flex flex-wrap gap-1.5">
                {p.tags.slice(0, 3).map((tag) => (
                  <span
                    key={tag}
                    className="text-xs text-muted bg-background px-2 py-0.5 rounded"
                  >
                    {tag}
                  </span>
                ))}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section className="border-t border-border bg-card/30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 text-center">
          <h2 className="text-2xl font-bold mb-4">
            Check your configuration files
          </h2>
          <p className="text-muted mb-6 max-w-lg mx-auto">
            Upload your CLAUDE.md, skill files, or settings.json to get
            instant, rule-based feedback with actionable suggestions.
          </p>
          <Link
            href="/linter"
            className="inline-flex items-center px-6 py-3 bg-accent hover:bg-accent-light text-white font-medium rounded-lg transition-colors"
          >
            Try the Linter
          </Link>
        </div>
      </section>
    </div>
  );
}
