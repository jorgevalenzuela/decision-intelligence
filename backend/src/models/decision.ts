export type DecisionStatus = 'Draft' | 'Accepted' | 'Superseded';

export interface Decision {
  id: string;
  project: string;
  title: string;
  date_created: string;
  date_updated: string;
  status: DecisionStatus;
  author: string;
  context: string;
  decision: string;
  alternatives: string[];
  consequences: string;
  outcome: string;
  lesson: string;
  ai_suggested: boolean;
  ai_accepted: boolean;
  ai_notes: string;
  superseded_by: string | null;
}

export interface CreateDecisionInput {
  project: string;
  title: string;
  status?: DecisionStatus;
  author?: string;
  context?: string;
  decision?: string;
  alternatives?: string[];
  consequences?: string;
  outcome?: string;
  lesson?: string;
  ai_suggested?: boolean;
  ai_accepted?: boolean;
  ai_notes?: string;
  superseded_by?: string | null;
}

export interface UpdateDecisionInput extends Partial<CreateDecisionInput> {}

// Row as stored in SQLite (booleans as integers, alternatives as JSON string)
export interface DecisionRow {
  id: string;
  project: string;
  title: string;
  date_created: string;
  date_updated: string;
  status: string;
  author: string;
  context: string;
  decision: string;
  alternatives: string;
  consequences: string;
  outcome: string;
  lesson: string;
  ai_suggested: number;
  ai_accepted: number;
  ai_notes: string;
  superseded_by: string | null;
}

export function rowToDecision(row: DecisionRow): Decision {
  return {
    ...row,
    status: row.status as DecisionStatus,
    alternatives: JSON.parse(row.alternatives || '[]'),
    ai_suggested: row.ai_suggested === 1,
    ai_accepted: row.ai_accepted === 1,
  };
}
