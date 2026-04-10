@AGENTS.md

## Overview

Claude Code Center of Excellence - a Next.js 15 app with a scanner CLI for aggregating best practices and a linter tool for configuration files.

## Commands

- **Dev**: `npm run dev` (port 3000)
- **Build**: `npm run build`
- **Lint**: `npm run lint`
- **Scan**: `npm run scan` (updates data/ directory)
- **Scan (dry run)**: `npm run scan:dry-run`

## Conventions

- TypeScript strict mode
- Tailwind CSS v4 with CSS custom properties for theming
- Data stored as JSON in `data/` directory (version controlled)
- Scanner seed rules in `scanner/seed-rules/` are never overwritten by scans
- Auto-generated rules prefixed with `auto-`
