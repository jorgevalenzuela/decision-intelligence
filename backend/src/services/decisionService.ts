import { DatabaseSync } from 'node:sqlite';
import { getDb, nextDecisionId } from '../database';
import {
  Decision,
  DecisionRow,
  CreateDecisionInput,
  UpdateDecisionInput,
  rowToDecision,
} from '../models/decision';

function queryAll(db: DatabaseSync, sql: string, ...params: unknown[]): DecisionRow[] {
  return db.prepare(sql).all(...params) as unknown as DecisionRow[];
}

function queryOne(db: DatabaseSync, sql: string, ...params: unknown[]): DecisionRow | undefined {
  return db.prepare(sql).get(...params) as unknown as DecisionRow | undefined;
}

export function createDecision(input: CreateDecisionInput): Decision {
  const db = getDb();
  const id = nextDecisionId(db);
  const now = new Date().toISOString();

  db.prepare(`
    INSERT INTO decisions (
      id, project, title, date_created, date_updated, status, author,
      context, decision, alternatives, consequences, outcome, lesson,
      ai_suggested, ai_accepted, ai_notes, superseded_by
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `).run(
    id,
    input.project,
    input.title,
    now,
    now,
    input.status ?? 'Draft',
    input.author ?? '',
    input.context ?? '',
    input.decision ?? '',
    JSON.stringify(input.alternatives ?? []),
    input.consequences ?? '',
    input.outcome ?? '',
    input.lesson ?? '',
    input.ai_suggested ? 1 : 0,
    input.ai_accepted ? 1 : 0,
    input.ai_notes ?? '',
    input.superseded_by ?? null,
  );

  return getDecisionById(id)!;
}

export function getAllDecisions(): Decision[] {
  const db = getDb();
  return queryAll(db, 'SELECT * FROM decisions ORDER BY date_created DESC').map(rowToDecision);
}

export function getDecisionById(id: string): Decision | null {
  const db = getDb();
  const row = queryOne(db, 'SELECT * FROM decisions WHERE id = ?', id);
  return row ? rowToDecision(row) : null;
}

export function getDecisionsByProject(project: string): Decision[] {
  const db = getDb();
  return queryAll(
    db,
    'SELECT * FROM decisions WHERE project = ? ORDER BY date_created DESC',
    project,
  ).map(rowToDecision);
}

export function updateDecision(id: string, input: UpdateDecisionInput): Decision | null {
  const db = getDb();
  const existing = getDecisionById(id);
  if (!existing) return null;

  const now = new Date().toISOString();
  const merged = { ...existing, ...input };

  db.prepare(`
    UPDATE decisions SET
      project       = ?,
      title         = ?,
      date_updated  = ?,
      status        = ?,
      author        = ?,
      context       = ?,
      decision      = ?,
      alternatives  = ?,
      consequences  = ?,
      outcome       = ?,
      lesson        = ?,
      ai_suggested  = ?,
      ai_accepted   = ?,
      ai_notes      = ?,
      superseded_by = ?
    WHERE id = ?
  `).run(
    merged.project,
    merged.title,
    now,
    merged.status,
    merged.author,
    merged.context,
    merged.decision,
    JSON.stringify(merged.alternatives),
    merged.consequences,
    merged.outcome,
    merged.lesson,
    merged.ai_suggested ? 1 : 0,
    merged.ai_accepted ? 1 : 0,
    merged.ai_notes,
    merged.superseded_by ?? null,
    id,
  );

  return getDecisionById(id);
}

export function deleteDecision(id: string): boolean {
  const db = getDb();
  const result = db.prepare('DELETE FROM decisions WHERE id = ?').run(id);
  return (result.changes as number) > 0;
}

export function getAnalyticsSummary() {
  const db = getDb();

  const byProject = db
    .prepare('SELECT project, COUNT(*) as count FROM decisions GROUP BY project ORDER BY count DESC')
    .all() as { project: string; count: number }[];

  const byStatus = db
    .prepare('SELECT status, COUNT(*) as count FROM decisions GROUP BY status')
    .all() as { status: string; count: number }[];

  const aiStats = db
    .prepare(`
      SELECT
        COUNT(*) as total,
        SUM(ai_suggested) as ai_suggested,
        SUM(ai_accepted) as ai_accepted
      FROM decisions
    `)
    .get() as { total: number; ai_suggested: number; ai_accepted: number };

  return { byProject, byStatus, aiStats };
}
