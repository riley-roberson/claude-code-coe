import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import Link from "next/link";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: {
    default: "Claude Code CoE",
    template: "%s | Claude Code CoE",
  },
  description:
    "Center of Excellence for Claude Code best practices, linting, and configuration guidance.",
  openGraph: {
    title: "Claude Code Center of Excellence",
    description:
      "A living knowledge hub of best practices for Claude Code. Browse curated guidance, lint your configuration files, and level up your AI-assisted development workflow.",
    type: "website",
    siteName: "Claude Code CoE",
  },
  twitter: {
    card: "summary_large_image",
    title: "Claude Code Center of Excellence",
    description:
      "Best practices, linting, and configuration guidance for Claude Code.",
  },
};

function Nav() {
  return (
    <nav className="border-b border-border bg-card/50 backdrop-blur-sm sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          <Link href="/" className="flex items-center gap-3 group">
            <span className="text-2xl font-bold text-accent group-hover:text-accent-light transition-colors">
              CC
            </span>
            <span className="text-lg font-semibold text-foreground">
              Claude Code CoE
            </span>
          </Link>
          <div className="flex items-center gap-6">
            <Link
              href="/best-practices"
              className="text-muted hover:text-foreground transition-colors text-sm font-medium"
            >
              Best Practices
            </Link>
            <Link
              href="/linter"
              className="text-muted hover:text-foreground transition-colors text-sm font-medium"
            >
              Linter
            </Link>
            <a
              href="https://github.com/anthropics/claude-code"
              target="_blank"
              rel="noopener noreferrer"
              className="text-muted hover:text-foreground transition-colors text-sm font-medium"
            >
              GitHub
            </a>
          </div>
        </div>
      </div>
    </nav>
  );
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">
        <Nav />
        <main className="flex-1">{children}</main>
        <footer className="border-t border-border py-6 text-center text-sm text-muted">
          <div className="max-w-7xl mx-auto px-4">
            Claude Code Center of Excellence &mdash; Community-driven best
            practices for Claude Code
          </div>
        </footer>
      </body>
    </html>
  );
}
