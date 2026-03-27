# Decision Intelligence System

A lightweight full-stack web app to capture, store, and analyze software engineering decisions made during development.

## Stack

- **Frontend:** React + TypeScript + Vite + Tailwind CSS
- **Backend:** Node.js + Express + TypeScript
- **Database:** SQLite via Node.js built-in `node:sqlite` (requires Node 22.5+)

## Quick Start

**Terminal 1 — Backend:**

```bash
cd backend
npm install
npm run dev
# API running at http://localhost:3001
```

**Terminal 2 — Frontend:**

```bash
cd frontend
npm install
npm run dev
# App running at http://localhost:5173
```

## API Reference

| Method | Path | Description |
|--------|------|-------------|
| POST | /api/decisions | Create a decision |
| GET | /api/decisions | List all decisions |
| GET | /api/decisions/:id | Get one decision |
| PUT | /api/decisions/:id | Update a decision |
| DELETE | /api/decisions/:id | Delete a decision |
| GET | /api/decisions/project/:name | Filter by project |
| GET | /api/analytics/summary | Analytics summary |
| GET | /api/health | Health check |

## Project Structure

```
decision-intelligence/
├── backend/
│   ├── src/
│   │   ├── database.ts          # SQLite connection + schema
│   │   ├── index.ts             # Express app entry
│   │   ├── models/decision.ts   # Types + row mapper
│   │   ├── routes/
│   │   │   ├── decisions.ts     # CRUD routes
│   │   │   └── analytics.ts     # Analytics route
│   │   ├── services/
│   │   │   └── decisionService.ts  # Business logic
│   │   └── types/
│   │       └── node-sqlite.d.ts    # Type declarations for node:sqlite
│   └── data/decisions.db        # Created on first run (gitignored)
├── frontend/
│   └── src/
│       ├── components/ExportButton.tsx
│       ├── pages/
│       │   ├── Analytics.tsx
│       │   ├── DecisionDetail.tsx
│       │   ├── DecisionForm.tsx
│       │   └── DecisionList.tsx
│       ├── services/api.ts
│       └── types/decision.ts
├── DECISIONS.md                 # Architecture decisions for this project
└── README.md
```

## Decision IDs

Decisions are assigned sequential IDs in the format `DEC-001`, `DEC-002`, etc. These IDs are stable, human-readable, and can be cross-referenced in the `superseded_by` field.

## Export

- From the detail view, export any single decision as a Markdown file.
- The project's `DECISIONS.md` file documents the architectural decisions made during construction of this system.
