import { CreateDecisionInput, DecisionStatus } from '../types/decision';

// Handles two formats:
//
// Format A — Claude.ai output (tables + **Bold:** headers):
//   ## DEC-002: Title
//   | Field | Details |  ← metadata table
//   **Context:**         ← section headers
//   text...
//   | AI Suggested | AI Accepted | AI Notes |  ← AI footer table
//
// Format B — this tool's own DECISIONS.md export (### headings + bullet metadata):
//   ## DEC-002: Title
//   - **Status:** Accepted
//   ### Context
//   text...

export interface ParseResult {
  input: CreateDecisionInput;
  warnings: string[];
}

// Strip markdown bold/italic formatting from a string
function stripFormatting(s: string): string {
  return s.replace(/\*\*/g, '').replace(/\*/g, '').trim();
}

// Parse a markdown table into an array of row objects keyed by header.
// Returns null if the lines don't look like a table.
function parseTable(lines: string[]): Record<string, string>[] | null {
  const rows: string[][] = [];
  for (const line of lines) {
    if (!line.trim().startsWith('|')) return null;
    // Skip separator rows like |---|---|
    if (/^\|[\s\-|]+\|$/.test(line.trim())) continue;
    const cells = line
      .split('|')
      .slice(1, -1)
      .map((c) => stripFormatting(c.trim()));
    rows.push(cells);
  }
  if (rows.length < 2) return null;
  const headers = rows[0];
  return rows.slice(1).map((row) => {
    const obj: Record<string, string> = {};
    headers.forEach((h, i) => {
      obj[h.toLowerCase()] = row[i] ?? '';
    });
    return obj;
  });
}

export function parseDecisionMarkdown(md: string): ParseResult {
  const warnings: string[] = [];
  const lines = md.split('\n');

  let title = '';
  const meta: Record<string, string> = {};
  const sections: Record<string, string[]> = {};
  let aiSuggested = false;
  let aiAccepted = false;
  let aiNotes = '';

  // ── Pass 1: find title ───────────────────────────────────────────────────
  for (const line of lines) {
    if (/^##\s/.test(line) && !title) {
      title = line.replace(/^##\s+/, '').replace(/^DEC-\d+:\s*/, '').trim();
      break;
    }
  }

  // ── Pass 2: detect format ────────────────────────────────────────────────
  const hasBoldHeaders = lines.some((l) => /^\*\*[A-Z][^*]+:\*\*\s*$/.test(l.trim()) ||
                                            /^\*\*[A-Z][^*]+:\*\*\s+\S/.test(l.trim()));
  const hasHashHeaders = lines.some((l) => /^###\s/.test(l));

  if (hasBoldHeaders) {
    parseClaudeFormat(lines, meta, sections);
  } else if (hasHashHeaders) {
    parseExportFormat(lines, meta, sections);
  } else {
    // Best-effort: try both
    parseClaudeFormat(lines, meta, sections);
    if (Object.keys(sections).length === 0) parseExportFormat(lines, meta, sections);
  }

  // ── Parse AI footer table (Claude.ai format) ─────────────────────────────
  // Find a table whose first header contains "AI Suggested"
  let i = 0;
  while (i < lines.length) {
    if (lines[i].trim().startsWith('|') && /ai suggested/i.test(lines[i])) {
      const tableLines: string[] = [];
      while (i < lines.length && lines[i].trim().startsWith('|')) {
        tableLines.push(lines[i]);
        i++;
      }
      const parsed = parseTable(tableLines);
      if (parsed && parsed.length > 0) {
        const row = parsed[0];
        aiSuggested = /yes/i.test(row['ai suggested'] ?? '');
        aiAccepted = /yes/i.test(row['ai accepted'] ?? '');
        aiNotes = row['ai notes'] ?? '';
      }
      break;
    }
    i++;
  }

  // ── Fallback: AI fields from meta (export format) ────────────────────────
  if (!aiSuggested && meta['ai suggested']) {
    const raw = meta['ai suggested'];
    aiSuggested = /yes/i.test(raw);
    aiAccepted = /accepted:\s*yes/i.test(raw);
  }

  // ── Validate status ───────────────────────────────────────────────────────
  const validStatuses: DecisionStatus[] = ['Draft', 'Accepted', 'Superseded'];
  const rawStatus = meta['status'] ?? '';
  const status: DecisionStatus =
    validStatuses.find((s) => s.toLowerCase() === rawStatus.toLowerCase()) ?? 'Draft';
  if (rawStatus && status === 'Draft' && rawStatus.toLowerCase() !== 'draft') {
    warnings.push(`Unknown status "${rawStatus}", defaulting to Draft`);
  }

  if (!title) warnings.push('No title found (expected a ## heading)');
  if (!meta['project']) warnings.push('No project found — fill it in before saving');

  // ── Parse alternatives ────────────────────────────────────────────────────
  const altLines =
    sections['alternatives considered'] ??
    sections['alternatives'] ??
    [];
  const alternatives: string[] = [];
  let buf = '';
  for (const line of altLines) {
    const m = line.match(/^-\s+(.*)/);
    if (m) {
      if (buf) alternatives.push(buf.trim());
      buf = m[1];
    } else if (buf && line.trim()) {
      buf += ' ' + line.trim();
    }
  }
  if (buf) alternatives.push(buf.trim());

  function sectionText(...names: string[]): string {
    for (const name of names) {
      const s = sections[name];
      if (s?.length) return s.join('\n').trim();
    }
    return '';
  }

  const input: CreateDecisionInput = {
    project: meta['project'] ?? '',
    title,
    status,
    author: meta['author'] ?? '',
    context: sectionText('context'),
    decision: sectionText('decision'),
    alternatives,
    consequences: sectionText('consequences'),
    outcome: sectionText('outcome'),
    lesson: sectionText('lesson', 'lesson learned'),
    ai_suggested: aiSuggested,
    ai_accepted: aiAccepted,
    ai_notes: aiNotes || sectionText('ai notes', 'ai metadata'),
    superseded_by: meta['superseded by'] || null,
  };

  return { input, warnings };
}

// ── Format A: Claude.ai (**Bold:** section headers, metadata table) ──────────
function parseClaudeFormat(
  lines: string[],
  meta: Record<string, string>,
  sections: Record<string, string[]>,
): void {
  let currentSection: string | null = null;
  let i = 0;

  // Look for metadata table (first table after the title)
  let foundMetaTable = false;
  while (i < lines.length && !foundMetaTable) {
    if (lines[i].trim().startsWith('|') && /field|id|status|project|author|date/i.test(lines[i])) {
      const tableLines: string[] = [];
      while (i < lines.length && lines[i].trim().startsWith('|')) {
        tableLines.push(lines[i]);
        i++;
      }
      const parsed = parseTable(tableLines);
      if (parsed) {
        // Two possible shapes:
        // Shape 1: | Field | Details |  (two-column, each row is a field)
        // Shape 2: | ID | Date | Status | ... | (header row + data row)
        const headers = Object.keys(parsed[0]);
        if (headers.includes('field') || headers.includes('details')) {
          // Shape 1: each row is { field: "Status", details: "Accepted" }
          for (const row of parsed) {
            const key = (row['field'] ?? '').toLowerCase().trim();
            const val = row['details'] ?? row[Object.keys(row)[1]] ?? '';
            if (key) meta[key] = val;
          }
        } else {
          // Shape 2: single data row
          const row = parsed[0];
          for (const [k, v] of Object.entries(row)) {
            meta[k.toLowerCase().trim()] = v;
          }
        }
        foundMetaTable = true;
      }
      continue;
    }
    i++;
  }

  // Now parse sections from **Header:** lines
  i = 0;
  while (i < lines.length) {
    const line = lines[i];

    // **Context:** or **Context:** text on same line
    const boldMatch = line.match(/^\*\*([^*]+?):\*\*\s*(.*)/);
    if (boldMatch) {
      currentSection = boldMatch[1].toLowerCase().trim();
      if (!sections[currentSection]) sections[currentSection] = [];
      const inline = boldMatch[2].trim();
      if (inline) sections[currentSection].push(inline);
      i++;
      continue;
    }

    if (currentSection !== null && !/^\|/.test(line)) {
      sections[currentSection].push(line);
    }

    i++;
  }
}

// ── Format B: Export format (### headings, - **key:** value bullets) ─────────
function parseExportFormat(
  lines: string[],
  meta: Record<string, string>,
  sections: Record<string, string[]>,
): void {
  let currentSection: string | null = null;
  let inMeta = false;

  for (const line of lines) {
    if (/^##\s/.test(line)) {
      inMeta = true;
      currentSection = null;
      continue;
    }

    if (/^###\s/.test(line)) {
      currentSection = line.replace(/^###\s+/, '').trim().toLowerCase();
      inMeta = false;
      if (!sections[currentSection]) sections[currentSection] = [];
      continue;
    }

    if (inMeta) {
      const m = line.match(/^-\s+\*\*(.+?)\*\*:\s*(.*)/);
      if (m) {
        meta[m[1].toLowerCase().trim()] = m[2].trim();
        continue;
      }
      if (line.trim() !== '') inMeta = false;
    }

    if (currentSection !== null) {
      sections[currentSection].push(line);
    }
  }
}
