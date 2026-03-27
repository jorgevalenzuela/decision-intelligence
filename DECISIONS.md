# Decision Intelligence System — Architecture Decisions

This file documents the key decisions made during the construction of the Decision Intelligence System itself. It is the first project to be fully documented using the system it builds.

---

## DEC-001: Use SQLite via better-sqlite3 for local persistence

- **Project:** decision-intelligence
- **Status:** Accepted
- **Author:** Claude Code
- **Date:** 2026-03-26

### Context

The system needs persistent storage that works locally without infrastructure setup. Users should be able to run this tool immediately after cloning, with no database server to configure.

### Decision

Use SQLite via the `better-sqlite3` library for synchronous, file-based storage.

### Alternatives Considered

- PostgreSQL — requires a running server, Docker, or local install
- MongoDB — same overhead problem, overkill for structured tabular data
- In-memory store — data loss on restart, not viable for a decision log

### Consequences

- Zero-config local setup
- Synchronous API simplifies service layer (no async/await in DB calls)
- Not suitable for multi-user concurrent writes at scale, but that is not a requirement for this tool

### Lesson Learned

For developer tools that run locally, removing infrastructure friction matters more than picking the "most scalable" database.

---

## DEC-002: Separate routes → services → database layers

- **Project:** decision-intelligence
- **Status:** Accepted
- **Author:** Claude Code
- **Date:** 2026-03-26

### Context

The backend could be written as a single file, but this would make the codebase hard to read and extend.

### Decision

Enforce a three-layer architecture: routes handle HTTP concerns, services contain business logic, and the database module owns schema and connection management.

### Alternatives Considered

- Single-file backend — fast to write, hard to test or extend
- ORM (TypeORM, Prisma) — adds abstraction overhead not warranted for a single table

### Consequences

- Routes stay thin: validate input, call service, return result
- Services can be tested without spinning up Express
- Adding new endpoints or changing DB schema has a clear home

---

## DEC-003: Auto-generate DEC-NNN IDs via a counter table

- **Project:** decision-intelligence
- **Status:** Accepted
- **Author:** Claude Code
- **Date:** 2026-03-26

### Context

Decisions need human-readable, stable IDs that sort chronologically and can be referenced in text (e.g., "superseded by DEC-005").

### Decision

Maintain an `id_counter` table with a single row. Each `INSERT` atomically increments it and returns the new value, formatted as `DEC-NNN` (zero-padded to 3 digits).

### Alternatives Considered

- UUID — not human readable, hard to reference in prose
- Auto-increment rowid — works but ties the ID format to SQLite internals
- Application-level counter — race-prone without transactions

### Consequences

- IDs are stable, sequential, and human-friendly
- Counter is transactionally safe under better-sqlite3's synchronous model
- Padding to 3 digits supports up to 999 decisions before format changes (sufficient for the intended use case)

---

## DEC-004: Vite proxy to avoid CORS complexity in development

- **Project:** decision-intelligence
- **Status:** Accepted
- **Author:** Claude Code
- **Date:** 2026-03-26

### Context

Frontend (port 5173) calls backend (port 3001). Without configuration, browsers block cross-origin requests.

### Decision

Configure Vite's `server.proxy` to forward `/api` requests to `http://localhost:3001`, so the frontend always calls its own origin.

### Alternatives Considered

- Wildcard CORS on backend — works but hides the origin relationship; acceptable for production but noisy in development
- Single process serving both — complicates build pipeline for a dev tool

### Consequences

- No CORS headers needed in development
- Backend still sets a specific CORS origin (`http://localhost:5173`) as a safety measure for production builds
- Frontend API service uses relative paths (`/api/...`), keeping it environment-agnostic

---

## DEC-005: Replace better-sqlite3 with built-in node:sqlite

- **Project:** decision-intelligence
- **Status:** Accepted
- **Author:** Claude Code
- **Date:** 2026-03-26
- **AI Suggested:** Yes (accepted: Yes)

### Context

`better-sqlite3` is a native Node addon that requires compiling C++ during `npm install`. Node.js v25 headers require C++20, but prebuilt binaries do not exist for v25 and the gyp build flags do not set `-std=c++20`, causing compilation to fail with ~20 errors.

### Decision

Use `node:sqlite` — the built-in SQLite module shipped with Node.js 22.5+. It provides a synchronous `DatabaseSync` API nearly identical to `better-sqlite3`, with zero native compilation required.

### Alternatives Considered

- Force C++20 compile flags via `CXXFLAGS` — fragile, environment-dependent
- `sql.js` (WASM SQLite) — pure JS but asynchronous and file I/O is manual
- Downgrade to Node 22 LTS — changes the user's environment instead of fixing the code

### Consequences

- `npm install` completes without native compilation
- Node.js 22.5+ is required (already satisfied by v25)
- One minor difference: `StatementSync.run()` returns `{ changes, lastInsertRowid }` vs better-sqlite3's `{ changes, lastInsertRowid }` — identical shape, no code change needed
- `node:sqlite` is marked "experimental" in Node 22–24; stable in Node 25

### Lesson Learned

Native addons are a significant friction point. For new projects, prefer built-in platform capabilities over third-party native modules when the API surface is equivalent.

---

## DEC-006: Place `/project/:name` route before `/:id`

- **Project:** decision-intelligence
- **Status:** Accepted
- **Author:** Claude Code
- **Date:** 2026-03-26

### Context

Express matches routes in declaration order. `/decisions/project/foo` would be captured by `/:id` (matching `id = "project"`) if declared first.

### Decision

Declare the `/project/:name` route before `/:id` in the router file.

### Consequences

- Routes resolve correctly without needing a regex guard
- Order dependency is noted as a comment in the route file

### Lesson Learned

Document route ordering when it is non-obvious — future maintainers will not expect the subtlety.
