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

export interface AnalyticsSummary {
  byProject: { project: string; count: number }[];
  byStatus: { status: string; count: number }[];
  aiStats: {
    total: number;
    ai_suggested: number;
    ai_accepted: number;
  };
}
