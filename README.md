# Decision Intelligence System

> *"AI made it too easy to just build. I was coding as a developer, 
> not a software engineer."*

A lightweight full-stack web app to capture, store, and analyze 
software engineering decisions made during development — 
especially AI-assisted development.

## Why This Exists

When building software with AI coding tools like Claude Code, 
a critical problem emerges: AI removes the friction that normally 
forces you to think, document, and decide like a software engineer. 
You describe what you want, AI writes the code, and suddenly you 
have working software — with no record of why it was built that way.

This tool is the first concrete artifact of the **AI-SDLC framework** — 
a structured approach to software engineering in the age of AI. 
It treats engineering decisions as data, not just markdown comments 
nobody reads.

## What It Does

- **Capture** decisions as they happen — context, alternatives, 
  trade-offs, and lessons
- **Store** them in a structured SQLite database for analysis
- **Analyze** patterns across projects over time
- **Export** decisions as formatted DECISIONS.md entries for any repo
- **Import** decisions pasted directly from Claude.ai conversations
- **Track** where AI suggestions were accepted vs overridden

## The Decision Template

Every decision captures:
- What was decided and why
- Alternatives considered and rejected
- Predicted consequences
- Actual outcome (filled in later)
- Lesson learned
- Whether AI suggested it and whether it was accepted

## Stack

- **Frontend:** React + TypeScript + Vite + Tailwind CSS
- **Backend:** Node.js + Express + TypeScript
- **Database:** SQLite via node:sqlite (Node 22.5+)

## Quick Start

Terminal 1 — Backend:
```bash
cd backend
npm install
npm run dev
# API running at http://localhost:3001
```

Terminal 2 — Frontend:
```bash
cd frontend
npm install
npm run dev
# App running at http://localhost:5173
```

## Part of AI-SDLC

This project is one component of a larger framework for 
AI-augmented software development. See the 
[AI-SDLC repository](#) for the full framework.

This project documents its own construction — see 
[DECISIONS.md](./DECISIONS.md) for every significant 
engineering decision made while building it.

## Author

Jorge Valenzuela — Computer Science Professor & Software Engineer  
Building at the intersection of AI, education, and software engineering.